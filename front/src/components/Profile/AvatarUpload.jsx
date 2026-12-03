import React, { useRef, useState } from "react";
import { useAuth } from "../../contexts/AuthContext";
import imagenPredeterminada from "../../assets/img/temp1.png";
import styles from "./AvatarUpload.module.css";

export default function AvatarUpload({ currentPhoto, userName }) {
  const { uploadPhoto } = useAuth();
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const fileInputRef = useRef();

  const handleAvatarClick = () => {
    if (!uploading) {
      fileInputRef.current?.click();
    }
  };

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setError("Por favor selecciona una imagen válida");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError("La imagen debe ser menor a 5MB");
      return;
    }

    setError("");
    setUploading(true);

    try {
      await uploadPhoto(file);
    } catch (err) {
      setError(err.message || "Error al subir la imagen");
    } finally {
      setUploading(false);
      e.target.value = null;
    }
  };

  return (
    <div className={styles.avatarSection}>
      <div
        className={`${styles.avatarWrapper} ${
          uploading ? styles.uploading : ""
        }`}
        onClick={handleAvatarClick}
        role="button"
        tabIndex={0}
        aria-label="Cambiar foto de perfil"
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            handleAvatarClick();
          }
        }}
      >
        {uploading && (
          <div className={styles.uploadOverlay}>
            <div className={styles.spinner} />
            <span>Subiendo...</span>
          </div>
        )}

        <img
          className={styles.avatar}
          src={currentPhoto || imagenPredeterminada}
          alt={`Foto de perfil de ${userName}`}
          onError={(e) => {
            if (e.currentTarget.getAttribute("src") !== imagenPredeterminada) {
              e.currentTarget.src = imagenPredeterminada;
            }
          }}
        />

        <div className={styles.uploadHint}>
          <i className="fas fa-camera" />
        </div>

        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          className={styles.fileInput}
          onChange={handleFileChange}
          disabled={uploading}
        />
      </div>

      {error && (
        <div className={styles.error} role="alert">
          {error}
        </div>
      )}
    </div>
  );
}
