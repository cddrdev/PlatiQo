import React, { useState, useEffect } from "react";
import { useAuth } from "../../contexts/AuthContext";
import styles from "./LoginModal.module.css";

export default function LoginModal({ isOpen, onClose }) {
  const { login, register } = useAuth();
  const [tab, setTab] = useState("login");
  const [form, setForm] = useState({
    nombre: "",
    email: "",
    password: "",
    telefono: "",
    direccion: "",
  });
  const [errors, setErrors] = useState({});
  const [show, setShow] = useState(false);
  const [shouldRender, setShouldRender] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setShouldRender(true);
      setTimeout(() => setShow(true), 20);
    } else {
      setShow(false);
    }
  }, [isOpen]);

  const resetForm = () => {
    setForm({
      nombre: "",
      email: "",
      password: "",
      telefono: "",
      direccion: "",
    });
    setErrors({});
  };

  const handleClose = () => {
    setShow(false);
    setTimeout(() => {
      setShouldRender(false);
      onClose();
      resetForm();
      setTab("login");
    }, 300);
  };

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setErrors({ ...errors, [e.target.name]: null, general: null });
  };

  const validate = () => {
    const errs = {};
    if (tab === "register" && !form.nombre.trim()) {
      errs.nombre = "El nombre es obligatorio";
    }
    if (!form.email.trim()) {
      errs.email = "El email es obligatorio";
    }
    if (!form.password) {
      errs.password = "La contraseña es obligatoria";
    }
    return errs;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const fieldErrors = validate();
    if (Object.keys(fieldErrors).length) {
      setErrors(fieldErrors);
      return;
    }

    if (!window.grecaptcha) {
      setErrors({ general: "reCAPTCHA no está disponible." });
      return;
    }

    window.grecaptcha.ready(async () => {
      try {
        const siteKey = import.meta.env.VITE_RECAPTCHA_SITE_KEY;
        const token = await window.grecaptcha.execute(siteKey, {
          action: tab === "login" ? "login" : "register",
        });

        if (tab === "login") {
          await login({
            email: form.email,
            password: form.password,
            captcha: token,
          });
        } else {
          await register({
            nombre: form.nombre,
            email: form.email,
            password: form.password,
            telefono: form.telefono,
            direccion: form.direccion,
            captcha: token,
          });
        }
        handleClose();
      } catch (err) {
        console.error("Error ejecutando reCAPTCHA:", err);
        setErrors({ general: "Error validando reCAPTCHA." });
      }
    });
  };

  if (!shouldRender) return null;

  return (
    <div
      className={`${styles.backdrop} ${
        show ? styles.backdropEnter : styles.backdropExit
      }`}
      onClick={handleClose}
    >
      <div
        className={`${styles.modal} ${
          show ? styles.modalEnter : styles.modalExit
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        <button className={styles.closeBtn} onClick={handleClose}>
          ×
        </button>

        <div className={styles.tabs}>
          <button
            className={`${styles.tab} ${tab === "login" ? styles.active : ""}`}
            onClick={() => setTab("login")}
          >
            Entrar
          </button>
          <button
            className={`${styles.tab} ${
              tab === "register" ? styles.active : ""
            }`}
            onClick={() => setTab("register")}
          >
            Registro
          </button>
        </div>

        <form className={styles.form} onSubmit={handleSubmit}>
          {errors.general && (
            <div className={styles.error}>{errors.general}</div>
          )}

          {tab === "register" && (
            <div className={styles.formGroup}>
              <label>Nombre</label>
              <input
                name="nombre"
                value={form.nombre}
                onChange={handleChange}
              />
              {errors.nombre && (
                <div className={styles.fieldError}>{errors.nombre}</div>
              )}
            </div>
          )}

          <div className={styles.formGroup}>
            <label>Email</label>
            <input
              name="email"
              type="email"
              value={form.email}
              onChange={handleChange}
            />
            {errors.email && (
              <div className={styles.fieldError}>{errors.email}</div>
            )}
          </div>

          <div className={styles.formGroup}>
            <label>Contraseña</label>
            <input
              name="password"
              type="password"
              value={form.password}
              onChange={handleChange}
            />
            {errors.password && (
              <div className={styles.fieldError}>{errors.password}</div>
            )}
          </div>

          {tab === "register" && (
            <>
              <div className={styles.formGroup}>
                <label>Teléfono</label>
                <input
                  name="telefono"
                  value={form.telefono}
                  onChange={handleChange}
                />
              </div>
              <div className={styles.formGroup}>
                <label>Dirección</label>
                <input
                  name="direccion"
                  value={form.direccion}
                  onChange={handleChange}
                />
              </div>
            </>
          )}

          <button type="submit" className={styles.submitBtn}>
            {tab === "login" ? "Entrar" : "Crear Cuenta"}
          </button>
        </form>
      </div>
    </div>
  );
}
