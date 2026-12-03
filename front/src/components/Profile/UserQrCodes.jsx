import { useEffect, useState } from "react";
import { useAuth } from "../../contexts/AuthContext";
import { obtenerCodigosPedido } from "../../services/pedidoService";
import styles from "./UserQrCodes.module.css";

export default function UserQRCodes() {
  const { token } = useAuth();
  const [codes, setCodes] = useState([]);
  const [error, setError] = useState(null);

  const [showActive, setShowActive] = useState(false);
  const [showUsed, setShowUsed] = useState(false);

  useEffect(() => {
    if (!token) return;
    const controller = new AbortController();
    setError(null);
    obtenerCodigosPedido(token, controller.signal)
      .then((data) => setCodes(data.filter((codigo) => codigo.qrurl)))
      .catch((err) => {
        if (!controller.signal.aborted) {
          setCodes([]);
          setError(err.message);
        }
      });
    return () => controller.abort();
  }, [token]);

  const activeCodes = codes.filter((c) => !c.scanned);
  const usedCodes = codes.filter((c) => c.scanned);

  return (
    <div className={styles.container}>
      <h2 className={styles.title}>Mis Códigos QR</h2>
      {error && <p role="alert">{error}</p>}

      <section className={styles.section}>
        <h3
          className={`${styles.sectionTitle} ${styles.clickable}`}
          onClick={() => setShowActive((prev) => !prev)}
        >
          <span
            className={`${styles.sectionIcon} ${styles.notScannedIcon}`}
          ></span>
          Códigos Activos
          <span className={styles.chevron}>{showActive ? "▲" : "▼"}</span>
        </h3>

        {showActive &&
          (activeCodes.length > 0 ? (
            <div className={styles.grid}>
              {activeCodes.map((c) => (
                <div key={c.id} className={styles.qrCard}>
                  <div className={styles.statusBadge}>
                    <span className={styles.activeBadge}>
                      <span>⚡</span>
                      Activo
                    </span>
                  </div>
                  <div className={styles.qrImageContainer}>
                    <img
                      src={c.qrurl}
                      alt="Código QR activo"
                      className={styles.qrImage}
                    />
                  </div>
                  <div className={styles.qrContent}>
                    <div className={styles.qrInfo}>
                      <div className={styles.qrId}>Código #{c.id}</div>
                    </div>
                    <a
                      href={c.qrurl}
                      download={`qr_${c.id}.png`}
                      className={`${styles.downloadButton} ${styles.clickable}`}
                    >
                      <i className="fas fa-download" aria-hidden="true"></i>
                    </a>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className={styles.emptyState}>
              <div className={styles.emptyIcon}></div>
              <p className={styles.emptyText}>No tienes códigos QR activos</p>
              <p className={styles.emptySubtext}>
                Los códigos QR aparecerán aquí cuando realices pedidos
              </p>
            </div>
          ))}
      </section>

      <section className={styles.section}>
        <h3
          className={`${styles.sectionTitle} ${styles.clickable}`}
          onClick={() => setShowUsed((prev) => !prev)}
        >
          <span
            className={`${styles.sectionIcon} ${styles.scannedIcon}`}
          ></span>
          Códigos Utilizados
          <span className={styles.chevron}>{showUsed ? "▲" : "▼"}</span>
        </h3>

        {showUsed &&
          (usedCodes.length > 0 ? (
            <div className={styles.grid}>
              {usedCodes.map((c) => (
                <div key={c.id} className={styles.qrCard}>
                  <div className={styles.statusBadge}>
                    <span className={styles.usedBadge}>
                      <span>✓</span>
                      Usado
                    </span>
                  </div>
                  <div className={styles.qrImageContainer}>
                    <img
                      src={c.qrurl}
                      alt="Código QR utilizado"
                      className={`${styles.qrImage} ${styles.scannedQrImage}`}
                    />
                  </div>
                  <div className={styles.qrContent}>
                    <div className={styles.qrInfo}>
                      <div className={styles.qrId}>Código #{c.id}</div>
                      <div className={styles.scannedInfo}>
                        <span>🕒</span>
                        <span>Utilizado</span>
                      </div>
                      {c.scannedat && (
                        <div className={styles.scannedDate}>
                          {new Date(c.scannedat).toLocaleString("es-ES", {
                            year: "numeric",
                            month: "long",
                            day: "numeric",
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className={styles.emptyState}>
              <div className={styles.emptyIcon}>✅</div>
              <p className={styles.emptyText}>No hay códigos utilizados</p>
              <p className={styles.emptySubtext}>
                Los códigos utilizados aparecerán aquí
              </p>
            </div>
          ))}
      </section>
    </div>
  );
}
