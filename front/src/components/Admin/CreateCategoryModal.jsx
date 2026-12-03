import React, { useState } from "react";
import styles from "./Admin.module.css";

export default function CreateCategoryModal({ isOpen, onClose, onCreate }) {
  const [nombre, setNombre] = useState("");
  const [descripcion, setDescripcion] = useState("");
  const [error, setError] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!nombre.trim()) {
      setError("El nombre es obligatorio");
      return;
    }
    try {
      await onCreate({ nombre, descripcion });
      setNombre("");
      setDescripcion("");
      setError(null);
      onClose();
    } catch (err) {
      setError(err.message);
    }
  };

  if (!isOpen) return null;

  return (
    <div className={styles.modalBackdrop} onClick={onClose}>
      <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
        <button className={styles.modalClose} onClick={onClose}>
          ×
        </button>
        <h2 className={styles.modalTitle}>Nueva Categoría</h2>
        {error && <div className={styles.fieldError}>{error}</div>}
        <form className={styles.modalForm} onSubmit={handleSubmit}>
          <input
            name="nombre"
            className={styles.modalInput}
            placeholder="Nombre"
            value={nombre}
            onChange={(e) => setNombre(e.target.value)}
            required
          />
          <textarea
            name="descripcion"
            className={styles.modalInput}
            placeholder="Descripción"
            value={descripcion}
            onChange={(e) => setDescripcion(e.target.value)}
          />
          <div className={styles.modalActions}>
            <button
              type="button"
              className={`${styles.btn} ${styles.cancel}`}
              onClick={onClose}
            >
              Cancelar
            </button>
            <button type="submit" className={`${styles.btn} ${styles.confirm}`}>
              Crear
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
