import json
import os
from contextlib import closing
from pathlib import Path

import psycopg2
from dotenv import load_dotenv
from flask import Flask, jsonify, request
from flask_cors import CORS
from gpt4all import GPT4All
from psycopg2.extras import DictCursor


IA_DIR = Path(__file__).resolve().parent
MODEL_PATH = IA_DIR / "model" / "Llama-3.2-3B-Instruct-Q4_0.gguf"
MAX_PLATOS = 4

SALUDOS = {"hola", "buenos días", "buenas tardes", "buenas noches"}
PETICIONES_AYUDA = {"qué puedes hacer", "que puedes hacer", "ayuda"}

load_dotenv(IA_DIR.parent / "back" / ".env")

app = Flask(__name__)
CORS(app)

model = GPT4All(
    model_name=str(MODEL_PATH),
    model_type="llama",
    allow_download=False,
)

DATABASE_URL = os.getenv("DATABASE_URL", "").strip()
DB_CONFIG = {
    "dbname": os.getenv("DB_NAME", ""),
    "user": os.getenv("DB_USER", ""),
    "password": os.getenv("DB_PASSWORD", ""),
    "host": os.getenv("DB_HOST", "localhost"),
    "port": os.getenv("DB_PORT", "5432"),
}


def get_db_connection():
    if DATABASE_URL:
        return psycopg2.connect(DATABASE_URL)
    return psycopg2.connect(**DB_CONFIG)


def respuesta_trivial(texto):
    texto = " ".join(texto.lower().split()).strip("¡!¿?., ")

    if texto in SALUDOS:
        return (
            "¡Hola! Soy tu asistente del restaurante. "
            "Puedo recomendarte platos según tus gustos o "
            "responder dudas sobre nuestro menú."
        )
    if texto in PETICIONES_AYUDA:
        return (
            "Puedo recomendarte un plato: solo dime si "
            "quieres algo ligero, picante, vegetariano, etc. "
            "¡Pregúntame y te ayudo!"
        )
    if texto == "gracias":
        return "¡De nada! Si necesitas otra recomendación, solo escríbeme."
    return None


def normalizar_palabras_clave(claves):
    if isinstance(claves, str):
        try:
            claves = json.loads(claves)
        except json.JSONDecodeError:
            claves = claves.split(",")

    if not isinstance(claves, list):
        return []

    return [clave.strip() for clave in claves if isinstance(clave, str) and clave.strip()]


def cargar_platos():
    with closing(get_db_connection()) as conn, conn.cursor(cursor_factory=DictCursor) as cursor:
        cursor.execute("SELECT nombre, palabras_clave FROM platos")
        filas = cursor.fetchall()

        cursor.execute(
            "SELECT nombre, palabras_clave FROM platos_limitados "
            "WHERE fecha_expiracion > NOW()"
        )
        filas.extend(cursor.fetchall())

    return [
        {
            "nombre": fila["nombre"],
            "palabras_clave": normalizar_palabras_clave(fila["palabras_clave"]),
        }
        for fila in filas
    ]


def seleccionar_platos(platos, mensaje):
    mensaje = mensaje.lower()
    coincidentes = [
        plato
        for plato in platos
        if any(clave.lower() in mensaje for clave in plato["palabras_clave"])
    ]
    return (coincidentes or platos)[:MAX_PLATOS]


def construir_prompt(platos, mensaje):
    lineas = []
    for numero, plato in enumerate(platos, start=1):
        claves = ", ".join(plato["palabras_clave"]) or "sin palabras clave"
        lineas.append(f"{numero}. {plato['nombre']}: {claves}")

    lista_platos = "\n".join(lineas)
    return (
        "Eres una IA experta en recomendaciones de platos para un restaurante.\n"
        "Solo puedes basarte en la siguiente lista de platos (nombre + palabras clave):\n\n"
        f"{lista_platos}\n\n"
        "PETICIÓN DEL USUARIO:\n"
        f'"{mensaje}"\n\n'
        "Por favor, recomienda exactamente 1 plato de los listados arriba, "
        "explica brevemente por qué lo eliges y sugiere una guarnición o maridaje sencillo."
    )


@app.route("/api/ia/recomendar", methods=["POST"])
@app.route("/preguntar", methods=["POST"])
def recomendar():
    data = request.get_json(silent=True)
    mensaje = data.get("mensaje") if isinstance(data, dict) else None
    if not isinstance(mensaje, str) or not mensaje.strip():
        return jsonify({"error": 'Faltan datos: "mensaje".'}), 400

    mensaje = mensaje.strip()
    respuesta = respuesta_trivial(mensaje)
    if respuesta is not None:
        return jsonify({"respuesta": respuesta})

    try:
        platos = seleccionar_platos(cargar_platos(), mensaje)
        if not platos:
            return jsonify({"respuesta": "No hay platos disponibles para recomendar."})

        prompt = construir_prompt(platos, mensaje)
        with model.chat_session():
            respuesta = model.generate(prompt, max_tokens=256, temp=0.7)

        return jsonify({"respuesta": respuesta.strip()})
    except Exception:
        app.logger.exception("Error al procesar la recomendación")
        return jsonify({"error": "Error al procesar tu solicitud."}), 500


if __name__ == "__main__":
    app.run(host="0.0.0.0", port=5000)
