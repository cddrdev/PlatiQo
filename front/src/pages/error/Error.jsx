import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import styles from "./Error.module.css";

const Error = () => {
  const navigate = useNavigate();
  const [countdown, setCountdown] = useState(10);

  useEffect(() => {
    const timer = setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) {
          navigate("/");
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [navigate]);

  const handleGoHome = () => {
    navigate("/");
  };

  const handleGoBack = () => {
    window.history.back();
  };

  return (
    <div className={styles.errorContainer}>
      <div className={styles.errorContent}>
        <div className={styles.errorIcon}>
          <div className={styles.burger}>🍔</div>
          <div className={styles.sadFace}>😢</div>
        </div>

        <div className={styles.errorCode}>404</div>

        <h1 className={styles.errorTitle}>¡Oops! Página no encontrada</h1>

        <p className={styles.errorDescription}>
          Lo sentimos, pero la página que estás buscando no existe. Puede que
          haya sido movida, eliminada o que hayas escrito mal la URL.
        </p>

        <div className={styles.suggestions}>
          <h3>¿Qué puedes hacer?</h3>
          <ul>
            <li>Verificar que la URL esté escrita correctamente</li>
            <li>Usar el menú de navegación para encontrar lo que buscas</li>
            <li>Volver a la página anterior</li>
            <li>Ir a nuestra página principal</li>
          </ul>
        </div>

        <div className={styles.actionButtons}>
          <button className={styles.primaryBtn} onClick={handleGoHome}>
            🏠 Ir al Inicio
          </button>

          <button className={styles.secondaryBtn} onClick={handleGoBack}>
            ← Volver Atrás
          </button>
        </div>

        <div className={styles.autoRedirect}>
          <p>
            Serás redirigido automáticamente al inicio en{" "}
            <span className={styles.countdown}>{countdown}</span> segundos
          </p>
          <div className={styles.progressBar}>
            <div
              className={styles.progressFill}
              style={{
                width: `${((10 - countdown) / 10) * 100}%`,
              }}
            />
          </div>
        </div>
      </div>

      <div className={styles.floatingElements}>
        <div className={styles.floatingBurger}>🍔</div>
        <div className={styles.floatingPizza}>🍕</div>
        <div className={styles.floatingFries}>🍟</div>
      </div>
    </div>
  );
};

export default Error;
