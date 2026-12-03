import React from "react";
import styles from "./Button.module.css";

export default function Button({
  children,
  variant = "primary",
  size = "medium",
  icon,
  loading = false,
  disabled = false,
  className = "",
  ...props
}) {
  const buttonClass = [
    styles.button,
    styles[variant],
    styles[size],
    loading && styles.loading,
    className,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <button className={buttonClass} disabled={disabled || loading} {...props}>
      {loading ? (
        <span className={styles.loadingSpinner} />
      ) : (
        icon && <i className={icon} aria-hidden="true" />
      )}
      <span>{children}</span>
    </button>
  );
}
