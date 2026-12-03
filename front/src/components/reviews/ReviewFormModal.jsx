import React, { useState } from "react";
import modalStyles from "./ReviewFormModal.module.css";

export default function ReviewFormModal({
  isOpen,
  onClose,
  onSubmit,
  review,
  onChange,
  submitting,
  charCount,
  maxLength,
}) {
  const [hoverRating, setHoverRating] = useState(0);

  if (!isOpen) return null;

  return (
    <div
      className={`${modalStyles.modalOverlay} ${modalStyles.show}`}
      onClick={onClose}
    >
      <div
        className={`${modalStyles.modal} ${modalStyles.show}`}
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          className={modalStyles.modalClose}
          onClick={onClose}
          disabled={submitting}
        >
          &times;
        </button>
        <h3 className={modalStyles.modalTitle}>¡Tu opinión cuenta!</h3>

        <div
          className={`${modalStyles.modalStars}`}
          onMouseLeave={() => setHoverRating(0)}
        >
          {Array.from({ length: 5 }).map((_, idx) => {
            const isFilled = idx < review.puntuacion;
            const isHovered = idx < hoverRating;
            return (
              <span
                key={idx}
                className={[
                  modalStyles.star,
                  isFilled ? modalStyles.filled : "",
                  !isFilled && isHovered ? modalStyles.hovered : "",
                ]
                  .filter(Boolean)
                  .join(" ")}
                onClick={() =>
                  onChange({ target: { name: "puntuacion", value: idx + 1 } })
                }
                onMouseEnter={() => setHoverRating(idx + 1)}
              >
                ★
              </span>
            );
          })}
        </div>

        <form className={modalStyles.modalForm} onSubmit={onSubmit}>
          <textarea
            name="comentario"
            className={modalStyles.modalTextarea}
            placeholder="Escribe tu reseña..."
            value={review.comentario}
            onChange={onChange}
            maxLength={maxLength}
            rows={4}
            disabled={submitting}
            required
          />
          <div className={modalStyles.charCount}>
            {charCount}/{maxLength}
          </div>

          <div className={modalStyles.modalActions}>
            <button
              type="button"
              className={modalStyles.modalCancel}
              onClick={onClose}
              disabled={submitting}
            >
              Cancelar
            </button>
            <button
              type="submit"
              className={modalStyles.modalSubmit}
              disabled={submitting}
            >
              {submitting ? "Enviando…" : "Enviar reseña"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
