import React from "react";
import styles from "./Notification.module.css";

/**
 * @param {Object} props
 * @param {string} props.message
 * @param {string} props.type
 * @param {function} props.onClose
 */
export default function Notification({ message, type = "info", onClose }) {
  if (!message) return null;

  const getTypeClass = () => {
    switch (type) {
      case "success":
        return styles.success;
      case "error":
        return styles.error;
      case "warning":
        return styles.warning;
      default:
        return styles.info;
    }
  };

  const getIcon = () => {
    switch (type) {
      case "success":
        return "✅";
      case "error":
        return "❌";
      case "warning":
        return "⚠️";
      default:
        return "ℹ️";
    }
  };

  return (
    <div className={`${styles.notification} ${getTypeClass()}`}>
      <span className={styles.icon}>{getIcon()}</span>
      <p className={styles.message}>{message}</p>
      {onClose && (
        <button className={styles.closeBtn} onClick={onClose}>
          ×
        </button>
      )}
    </div>
  );
}
