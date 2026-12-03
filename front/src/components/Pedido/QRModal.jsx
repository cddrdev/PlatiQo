import React, { useEffect } from "react";
import styles from "./QRModal.module.css";

export default function QRModal({ isOpen, qrUrl, onClose }) {
  useEffect(() => {
    const handleKey = (e) => {
      if (e.key === "Escape" && isOpen) onClose();
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const fileExtension = qrUrl.startsWith("data:image/png") ? "png" : "jpg";
  const filename = `pedido_qr.${fileExtension}`;

  return (
    <div
      className={`${styles.backdrop} ${styles.backdropEnter}`}
      onClick={onClose}
    >
      <div
        className={`${styles.modal} ${styles.modalEnter}`}
        onClick={(e) => e.stopPropagation()}
      >
        <header className={styles.header}>
          <h2 className={styles.title}>Tu Código QR</h2>
          <button className={styles.closeBtn} onClick={onClose}>
            ×
          </button>
        </header>
        <div className={styles.content}>
          <img
            className={styles.qrImage}
            src={qrUrl}
            alt="Código QR del pedido"
          />
          <a className={styles.downloadBtn} href={qrUrl} download={filename}>
            Descargar QR
          </a>
        </div>
      </div>
    </div>
  );
}
