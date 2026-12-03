import React, { useState, useEffect } from "react";
import styles from "./Admin.module.css";

export default function NewPlatoLimitadoModal({
  isOpen,
  categories = [],
  onClose,
  onSave,
}) {
  const [form, setForm] = useState({
    nombre: "",
    descripcion: "",
    comensales: "",
    tiempo_preparacion: "",
    palabras_clave: "",
    categoria_id: "",
    foto: null,
    precio: "",
    fecha_expiracion: "",
  });

  useEffect(() => {
    if (categories.length && !form.categoria_id) {
      setForm((f) => ({ ...f, categoria_id: categories[0].categoria_id }));
    }
  }, [categories, form.categoria_id]);

  const handleChange = (e) => {
    const { name, value, files } = e.target;
    if (name === "foto") {
      setForm((f) => ({ ...f, foto: files[0] }));
    } else {
      setForm((f) => ({ ...f, [name]: value }));
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const fd = new FormData();
    fd.append("nombre", form.nombre);
    fd.append("descripcion", form.descripcion);
    fd.append("comensales", form.comensales);
    fd.append("tiempo_preparacion", form.tiempo_preparacion);
    fd.append("palabras_clave", form.palabras_clave);
    fd.append("categoria_id", form.categoria_id);
    fd.append("precio", form.precio);
    if (form.foto) fd.append("foto", form.foto);
    fd.append("fecha_expiracion", form.fecha_expiracion);
    onSave(fd);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className={styles.modalBackdrop} onClick={onClose}>
      <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
        <button className={styles.modalClose} onClick={onClose}>
          ×
        </button>
        <h2 className={styles.modalTitle}>Nuevo Plato Limitado</h2>

        <form className={styles.modalForm} onSubmit={handleSubmit}>
          <input
            name="nombre"
            placeholder="Nombre"
            required
            value={form.nombre}
            onChange={handleChange}
          />

          <textarea
            name="descripcion"
            placeholder="Descripción"
            required
            value={form.descripcion}
            onChange={handleChange}
          />

          <input
            type="file"
            name="foto"
            accept="image/*"
            onChange={handleChange}
          />

          <input
            name="comensales"
            type="number"
            placeholder="Comensales"
            required
            value={form.comensales}
            onChange={handleChange}
          />

          <input
            name="tiempo_preparacion"
            placeholder="Tiempo (HH:MM:SS)"
            required
            value={form.tiempo_preparacion}
            onChange={handleChange}
          />

          <input
            name="palabras_clave"
            placeholder="Palabras clave (coma-sep.)"
            value={form.palabras_clave}
            onChange={handleChange}
          />

          <input
            name="precio"
            type="number"
            step="0.01"
            placeholder="Precio (€)"
            required
            value={form.precio}
            onChange={handleChange}
          />

          <select
            name="categoria_id"
            value={form.categoria_id}
            onChange={handleChange}
            required
          >
            {categories.map((c) => (
              <option key={c.categoria_id} value={c.categoria_id}>
                {c.nombre}
              </option>
            ))}
          </select>

          <label>
            Fecha de expiración
            <input
              type="datetime-local"
              name="fecha_expiracion"
              required
              value={form.fecha_expiracion}
              onChange={handleChange}
            />
          </label>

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
