import React from "react";
import styles from "./Footer.module.css";

export default function Footer() {
  return (
    <footer className={styles.footer}>
      <div className={styles.container}>
        <div className={styles.top}>
          <div className={styles.contact}>
            <h3>Contacto</h3>
            <p>
              Teléfono: <a href="tel:+123456789">+12 345 67 89 10</a>
            </p>
            <p>
              Email:{" "}
              <a href="mailto:contacto@platiqo.com">contacto@platiqo.com</a>
            </p>
            <p>Dirección: Calle Calle, 123, Ciudad Ciudad</p>
          </div>
          <div className={styles.social}>
            <h3>Síguenos</h3>
            <div className={styles.socialLinks}>
              <a href="#" aria-label="Facebook">
                <i className="fab fa-facebook-f"></i>
              </a>
              <a href="#" aria-label="Twitter">
                <i className="fab fa-twitter"></i>
              </a>
              <a href="#" aria-label="Instagram">
                <i className="fab fa-instagram"></i>
              </a>
            </div>
          </div>
        </div>
        <div className={styles.bottom}>
          <p>&copy; 2025 PlatiQo. Todos los derechos reservados.</p>
        </div>
      </div>
    </footer>
  );
}
