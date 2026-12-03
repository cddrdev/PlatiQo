import React from "react";
import styles from "./Admin.module.css";

export default function DeleteConfirmModal({
  isOpen,
  message,
  onConfirm,
  onCancel,
}) {
  if (!isOpen) return null;
  return (
    <div className={styles.modalBackdrop} onClick={onCancel}>
      <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
        <button className={styles.modalClose} onClick={onCancel}>
          ×
        </button>
        <h2 className={styles.modalTitle}>Confirmar</h2>
        <p>{message}</p>
        <div className={styles.modalActions}>
          <button
            className={`${styles.btn} ${styles.cancel}`}
            onClick={onCancel}
          >
            Cancelar
          </button>
          <button
            className={`${styles.btn} ${styles.delete}`}
            onClick={() => {
              onConfirm();
              onCancel();
            }}
          >
            Eliminar
          </button>
        </div>
      </div>
    </div>
  );
}
