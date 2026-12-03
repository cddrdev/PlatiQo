import React, { useState, useEffect } from "react";
import Header from "../../components/Common/Header";
import Footer from "../../components/Common/Footer";
import ThemeToggle from "../../components/Common/ThemeToggle";
import BackToTop from "../../components/Common/BackToTop";
import LimitadoCard from "../../components/Limitados/LimitadoCard";
import { listPlatosLimitadosPublic } from "../../services/limitadoService";
import styles from "./Limitados.module.css";
import Chatbot from "../../components/Common/Chatbot.jsx";

export default function Limitados() {
  const [limitadosData, setLimitadosData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    async function loadLimitados() {
      setLoading(true);
      try {
        const platos = await listPlatosLimitadosPublic();
        const mapped = platos.map((plato) => ({
          id: plato.plato_limitado_id || plato.id,
          title: plato.nombre,
          desc: plato.descripcion,
          image: plato.foto_url || "",
          categoria: plato.categoria?.nombre || "Sin categoría",
          price: plato.precio,
        }));
        setLimitadosData(mapped);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }
    loadLimitados();
  }, []);

  if (loading) return <p className={styles.loading}>Cargando…</p>;
  if (error) return <p className={styles.error}>{error}</p>;

  return (
    <>
      <Header />
      <Chatbot />
      <main className={styles.limitados}>
        <h1 className={styles.title}>Platos Limitados</h1>
        <div className={styles.cardGrid}>
          {limitadosData.map((plato) => (
            <LimitadoCard key={plato.id} plato={plato} />
          ))}
        </div>
      </main>
      <Footer />
      <ThemeToggle />
      <BackToTop />
    </>
  );
}
