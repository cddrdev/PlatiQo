import React from "react";
import styles from "./ReviewCard.module.css";

export default function ReviewCard({ review }) {
  const { comentario, author, puntuacion } = review;
  return (
    <div className={styles.card}>
      <p className={styles.text}>"{comentario}"</p>
      <span className={styles.author}>– {author}</span>
      <div className={styles.stars}>
        {Array.from({ length: puntuacion }).map((_, i) => (
          <span key={`filled-${i}`}>★</span>
        ))}
        {Array.from({ length: 5 - puntuacion }).map((_, i) => (
          <span key={`empty-${i}`}>☆</span>
        ))}
      </div>
    </div>
  );
}
