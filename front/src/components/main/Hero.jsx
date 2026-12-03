import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import styles from "./Hero.module.css";
import { fetchMenuPlatos } from "../../services/menuService";

const shuffleArray = (array) => {
  const shuffled = [...array];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
};

export default function Hero() {
  const [images, setImages] = useState([]);
  const [idx, setIdx] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function fetchImages() {
      try {
        const platos = await fetchMenuPlatos();
        console.log("Platos recibidos:", platos);
        const dishImages = platos
          .filter((p) => p.foto_url)
          .map((p) => p.foto_url);
        if (dishImages.length === 0) {
          setError("No se encontraron imágenes de platos.");
        } else {
          const shuffledImages = shuffleArray(dishImages);
          setImages(shuffledImages);
        }
      } catch (err) {
        console.error("Error al cargar platos:", err);
        setError("Error al cargar platos.");
      } finally {
        setLoading(false);
      }
    }
    fetchImages();
  }, []);

  useEffect(() => {
    if (images.length > 0) {
      const timer = setInterval(() => {
        setIdx((i) => (i + 1) % images.length);
      }, 5000);
      return () => clearInterval(timer);
    }
  }, [images]);

  if (loading) return <div>Loading...</div>;
  if (error) return <div>{error}</div>;
  if (images.length === 0) return <div>No hay imágenes disponibles.</div>;

  return (
    <section id="hero" className={`${styles.hero} fade-in`}>
      <div className={styles.heroSlider}>
        {images.map((src, i) => (
          <div
            key={i}
            className={`${styles.slide} ${i === idx ? styles.active : ""}`}
            style={{ backgroundImage: `url(${src})` }}
          />
        ))}
      </div>
      <div className={styles.heroOverlay}>
        <div className={styles.heroContent}>
          <h2>Descubre los Sabores Más Exclusivos</h2>
          <p>Selecciona tus platos favoritos y vive la experiencia PlatiQo.</p>
          <Link to="/menu" className={styles.btn}>
            Seleccionar Platos
          </Link>
        </div>
      </div>
    </section>
  );
}
