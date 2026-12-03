import React, { useState, useEffect } from "react";
import styles from "./Featured.module.css";
import { fetchMenuPlatos } from "../../services/menuService";
import imagenPredeterminada from "../../assets/img/temp1.png";

export default function Featured() {
  const [featured, setFeatured] = useState([]);
  const [error, setError] = useState(null);

  useEffect(() => {
    async function loadLatest() {
      try {
        const all = await fetchMenuPlatos();
        const latest = all
          .sort((a, b) => b.id - a.id)
          .slice(0, 3)
          .map(p => ({
            img: p.foto_url || imagenPredeterminada,
            title: p.nombre
          }));
        setFeatured(latest);
      } catch (err) {
        console.error(err);
        setError("No se pudieron cargar los platos destacados.");
      }
    }
    loadLatest();
  }, []);

  if (error) {
    return <p className={styles.error}>{error}</p>;
  }

  if (!featured.length) {
    return <p className={styles.loading}>Cargando platos destacados…</p>;
  }

  return (
    <section id="featured" className={`${styles.featured}`}>
      <div className={styles.container}>
        <h2 className={styles.title}>Platos Destacados y Nuevos</h2>
        <div className={styles.grid}>
          {featured.map((item, i) => (
            <div key={i} className={`${styles.card} card fade-in`}>
              <img src={item.img} alt={item.title} className={styles.image} />
              <h3 className={styles.cardTitle}>{item.title}</h3>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
