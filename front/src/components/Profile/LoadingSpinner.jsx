import React from "react";
import styles from "./LoadingSpinner.module.css";

export default function LoadingSpinner({ size = "medium", className = "" }) {
  return (
    <div
      className={`${styles.spinner} ${styles[size]} ${className}`}
      role="status"
      aria-label="Cargando"
    >
      <div className={styles.circle}></div>
    </div>
  );
}
