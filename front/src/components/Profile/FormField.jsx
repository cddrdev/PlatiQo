import React from "react";
import styles from "./FormField.module.css";

export default function FormField({
  label,
  name,
  type = "text",
  value,
  onChange,
  error,
  required = false,
  placeholder,
  autoComplete,
  className = "",
}) {
  const fieldId = `field-${name}`;
  const errorId = `error-${name}`;

  return (
    <div className={`${styles.field} ${className}`}>
      <label htmlFor={fieldId} className={styles.label}>
        {label}
        {required && (
          <span className={styles.required} aria-label="requerido">
            *
          </span>
        )}
      </label>

      <input
        id={fieldId}
        name={name}
        type={type}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        autoComplete={autoComplete}
        className={`${styles.input} ${error ? styles.inputError : ""}`}
        aria-describedby={error ? errorId : undefined}
        aria-invalid={error ? "true" : "false"}
      />

      {error && (
        <div id={errorId} className={styles.error} role="alert">
          {error}
        </div>
      )}
    </div>
  );
}
