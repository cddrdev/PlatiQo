import React, { useState } from "react";
import styles from "./Admin.module.css";

export default function EditUserModal({ user, onClose, onSave }) {
  const [form, setForm] = useState({
    id: user.id,
    nombre: user.nombre,
    email: user.email,
    telefono: user.telefono || "",
    direccion: user.direccion || "",
    puntos: user.puntos,
  });

  const handleChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave(form);
  };

  return (
    <div className={styles.modalBackdrop}>
      <div className={styles.modal}>
        <button className={styles.modalClose} onClick={onClose}>
          ×
        </button>
        <h2 className={styles.modalTitle}>Editar Usuario</h2>
        <form className={styles.modalForm} onSubmit={handleSubmit}>
          <input
            name="nombre"
            value={form.nombre}
            onChange={handleChange}
            placeholder="Nombre"
          />
          <input
            name="email"
            type="email"
            value={form.email}
            onChange={handleChange}
            placeholder="Email"
          />
          <input
            name="telefono"
            value={form.telefono}
            onChange={handleChange}
            placeholder="Teléfono"
          />
          <input
            name="direccion"
            value={form.direccion}
            onChange={handleChange}
            placeholder="Dirección"
          />
          <input
            name="puntos"
            type="number"
            value={form.puntos}
            onChange={handleChange}
            placeholder="Puntos"
          />
          <div className={styles.modalActions}>
            <button type="submit" className={`${styles.btn} ${styles.confirm}`}>
              Guardar
            </button>
            <button
              type="button"
              className={`${styles.btn} ${styles.cancel}`}
              onClick={onClose}
            >
              Cancelar
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
