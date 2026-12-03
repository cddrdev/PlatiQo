const axios = require("axios");

const IA_SERVICE_URL = process.env.IA_SERVICE_URL?.trim() || "http://127.0.0.1:5000";
const IA_TIMEOUT_MS = 120_000;

async function generarRecomendacion(req, res) {
  const mensaje = req.body?.mensaje;
  if (typeof mensaje !== "string" || !mensaje.trim()) {
    return res.status(400).json({ error: 'Faltan datos: "mensaje".' });
  }

  try {
    const { data } = await axios.post(
      "/api/ia/recomendar",
      { mensaje: mensaje.trim() },
      { baseURL: IA_SERVICE_URL, timeout: IA_TIMEOUT_MS, maxRedirects: 0 },
    );

    if (typeof data?.respuesta !== "string") {
      return res.status(502).json({ error: "Respuesta inválida del servicio de IA." });
    }

    return res.json({ respuesta: data.respuesta });
  } catch (error) {
    if (error.code === "ECONNABORTED" || error.code === "ETIMEDOUT") {
      return res.status(504).json({ error: "El servicio de IA tardó demasiado en responder." });
    }

    console.error("Error en el servicio de IA:", error.code, error.response?.status);
    return res.status(502).json({ error: "No se pudo obtener una recomendación del servicio de IA." });
  }
}

module.exports = { generarRecomendacion };
