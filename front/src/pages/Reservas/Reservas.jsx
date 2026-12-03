import React, { useState, useEffect } from "react";
import Header from "../../components/Common/Header.jsx";
import Footer from "../../components/Common/Footer.jsx";
import ThemeToggle from "../../components/Common/ThemeToggle.jsx";
import BackToTop from "../../components/Common/BackToTop.jsx";
import Chatbot from "../../components/Common/Chatbot.jsx";
import { useAuth } from "../../contexts/AuthContext.jsx";
import styles from "./Reservas.module.css";

export default function Reservas() {
  const { user, isAuthenticated } = useAuth();
  const [fecha, setFecha] = useState("");
  const [hora, setHora] = useState("");
  const [numPersonas, setNumPersonas] = useState(1);
  const [notas, setNotas] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [successMsg, setSuccessMsg] = useState("");
  const [disponibilidad, setDisponibilidad] = useState([]);

  useEffect(() => {
    if (!isAuthenticated) {
      return;
    }
    setError("");
  }, [isAuthenticated]);

  useEffect(() => {
    async function fetchDisponibilidad() {
      if (!fecha) {
        setDisponibilidad([]);
        return;
      }
      try {
        const res = await fetch(`/api/reservas/disponibilidad?fecha=${fecha}`, {
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
        });
        const data = await res.json();
        if (!res.ok) {
          throw new Error(data.message || "No se pudo obtener disponibilidad.");
        }
        setDisponibilidad(data);
      } catch (err) {
        setError(err.message);
        setDisponibilidad([]);
      }
    }

    if (isAuthenticated) {
      fetchDisponibilidad();
    }
  }, [fecha, isAuthenticated]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccessMsg("");

    if (!fecha) {
      setError("Selecciona una fecha.");
      return;
    }
    if (!hora) {
      setError("Selecciona una hora.");
      return;
    }
    if (numPersonas < 1) {
      setError("El número de personas debe ser al menos 1.");
      return;
    }

    const franjaSeleccionada = disponibilidad.find((d) => d.hora === hora);
    if (!franjaSeleccionada || franjaSeleccionada.libres < numPersonas) {
      setError("No hay suficientes plazas en esa franja horaria.");
      return;
    }

    setSubmitting(true);
    try {
      const fechaInicio = new Date(`${fecha}T${hora}`);
      const fechaFin = new Date(fechaInicio.getTime() + 2 * 60 * 60 * 1000);

      const payload = {
        usuario_id: user.usuario_id,
        fecha_inicio: fechaInicio.toISOString(),
        fecha_fin: fechaFin.toISOString(),
        numero_personas: numPersonas,
        notas,
      };

      const res = await fetch("/api/reservas", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || "Error al crear la reserva.");
      }
      setSuccessMsg("Reserva creada con éxito. ¡Te esperamos!");

      setFecha("");
      setHora("");
      setNumPersonas(1);
      setNotas("");
      setDisponibilidad([]);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className={styles.page}>
      <Header />
      <Chatbot />

      <main className={styles.main}>
        <h1 className={styles.title}>Reserva tu Mesa</h1>

        <div className={styles.card}>
          {!isAuthenticated ? (
            <p className={styles.error}>
              Inicia sesión para realizar una reserva
            </p>
          ) : (
            <>
              {error && <p className={styles.error}>{error}</p>}
              {successMsg && <p className={styles.success}>{successMsg}</p>}

              <form className={styles.form} onSubmit={handleSubmit}>
                <input type="hidden" name="usuario_id" value="21" />
                <div className={styles.field}>
                  <label htmlFor="fecha">
                    Fecha<span className={styles.required}>*</span>:
                  </label>
                  <input
                    type="date"
                    id="fecha"
                    value={fecha}
                    onChange={(e) => setFecha(e.target.value)}
                    required
                    className={styles.input}
                  />
                </div>

                {fecha && disponibilidad.length > 0 && (
                  <div className={styles.disponibilidadContainer}>
                    <label className={styles.labelDisponibilidad}>
                      Plazas disponibles para {fecha}:
                    </label>
                    <ul className={styles.listaDisponibilidad}>
                      {disponibilidad.map((d) => (
                        <li key={d.hora} className={styles.itemDisponibilidad}>
                          <strong>{d.hora}</strong>: {d.libres} plazas libres
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                <div className={styles.field}>
                  <label htmlFor="hora">
                    Hora<span className={styles.required}>*</span>:
                  </label>
                  <input
                    type="time"
                    id="hora"
                    value={hora}
                    onChange={(e) => setHora(e.target.value)}
                    required
                    className={styles.input}
                  />
                </div>

                <div className={styles.field}>
                  <label htmlFor="numPersonas">
                    Número de personas
                    <span className={styles.required}>*</span>:
                  </label>
                  <input
                    type="number"
                    id="numPersonas"
                    min="1"
                    value={numPersonas}
                    onChange={(e) =>
                      setNumPersonas(parseInt(e.target.value, 10))
                    }
                    required
                    className={styles.input}
                  />
                </div>

                <div className={styles.field}>
                  <label htmlFor="notas">Notas (opcional):</label>
                  <textarea
                    id="notas"
                    value={notas}
                    onChange={(e) => setNotas(e.target.value)}
                    placeholder="Por ejemplo: cumpleaños, alergias, etc."
                    className={styles.textarea}
                    rows="4"
                  />
                </div>

                <button
                  type="submit"
                  className={styles.submitBtn}
                  disabled={submitting}
                >
                  {submitting ? "Enviando..." : "Confirmar Reserva"}
                </button>
              </form>
            </>
          )}
        </div>
      </main>

      <Footer />
      <ThemeToggle />
      <BackToTop />
    </div>
  );
}
