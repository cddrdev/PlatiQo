import React, { useState, useEffect } from "react";
import styles from "./Admin.module.css";

export default function EditReviewModal({ isOpen, review, onClose, onSave }) {
  const [form, setForm] = useState({ comentario: "", puntuacion: 1 });

  useEffect(() => {
    if (review) {
      setForm({
        comentario: review.comentario,
        puntuacion: review.puntuacion,
      });
    }
  }, [review]);

  if (!isOpen) return null;

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((f) => ({
      ...f,
      [name]: name === "puntuacion" ? Number(value) : value,
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave(form);
    onClose();
  };

  return (
    <div className={styles.modalBackdrop} onClick={onClose}>
      <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
        <button className={styles.modalClose} onClick={onClose}>
          ×
        </button>
        <h2 className={styles.modalTitle}>Editar Reseña</h2>
        <form className={styles.modalForm} onSubmit={handleSubmit}>
          <label>Comentario</label>
          <textarea
            name="comentario"
            required
            value={form.comentario}
            onChange={handleChange}
          />
          <label>Puntuación</label>
          <select
            name="puntuacion"
            value={form.puntuacion}
            onChange={handleChange}
          >
            {[1, 2, 3, 4, 5].map((n) => (
              <option key={n} value={n}>
                {n}
              </option>
            ))}
          </select>
          <div className={styles.modalActions}>
            <button
              type="button"
              className={`${styles.btn} ${styles.cancel}`}
              onClick={onClose}
            >
              Cancelar
            </button>
            <button type="submit" className={`${styles.btn} ${styles.confirm}`}>
              Guardar
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
