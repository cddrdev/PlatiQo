import React, { useState } from "react";
import { Link } from "react-router-dom";
import styles from "./ReservaButton.module.css";

export default function ReservaButton({
  to = "/reservas",
  children,
  variant = "primary",
  size = "medium",
  disabled = false,
  loading = false,
  onClick,
  icon = "🍽️",
  showIcon = true,
}) {
  const [isClicked, setIsClicked] = useState(false);

  const handleClick = (e) => {
    if (disabled || loading) {
      e.preventDefault();
      return;
    }

    setIsClicked(true);
    setTimeout(() => setIsClicked(false), 150);

    if (onClick) {
      onClick(e);
    }
  };

  const buttonClasses = [
    styles.btn,
    styles[variant],
    styles[size],
    disabled && styles.disabled,
    loading && styles.loading,
    isClicked && styles.clicked,
  ]
    .filter(Boolean)
    .join(" ");

  const buttonContent = (
    <button
      className={buttonClasses}
      disabled={disabled || loading}
      onClick={handleClick}
      aria-label={children || "Reservar mesa en el restaurante"}
      type="button"
    >
      {loading ? (
        <>
          <span className={styles.spinner} aria-hidden="true"></span>
          <span>Procesando...</span>
        </>
      ) : (
        <>
          {showIcon && (
            <span className={styles.icon} aria-hidden="true">
              {icon}
            </span>
          )}
          <span className={styles.text}>{children || "Reservar Mesa"}</span>
          <span className={styles.arrow} aria-hidden="true">
            →
          </span>
        </>
      )}

      <span className={styles.ripple} aria-hidden="true"></span>

      <span className={styles.shine} aria-hidden="true"></span>
    </button>
  );

  if (disabled || loading) {
    return <div className={styles.wrapper}>{buttonContent}</div>;
  }

  return (
    <Link to={to} className={styles.wrapper}>
      {buttonContent}
    </Link>
  );
}
