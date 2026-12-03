import React, { useState, useEffect } from "react";
import { useAuth } from "../../contexts/AuthContext";
import { fetchReviews, postReview } from "../../services/reviewService";
import ReviewCard from "./ReviewCard";
import ReviewFormModal from "./ReviewFormModal";
import styles from "./ReviewsList.module.css";

const MAX_COMMENT_LENGTH = 300;
const REVIEWS_PER_PAGE = 15;

export default function ReviewsList() {
  const { isAuthenticated } = useAuth();
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [currentPage, setCurrentPage] = useState(0);
  const [showModal, setShowModal] = useState(false);
  const [newReview, setNewReview] = useState({ puntuacion: 0, comentario: "" });
  const [submitting, setSubmitting] = useState(false);
  const [starFilter, setStarFilter] = useState(0);

  useEffect(() => {
    fetchReviews()
      .then((data) => {
        setReviews(data);
        setLoading(false);
      })
      .catch(() => {
        setError("No se pudieron cargar las reseñas.");
        setLoading(false);
      });
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setNewReview((prev) => ({
      ...prev,
      [name]:
        name === "comentario" ? value.slice(0, MAX_COMMENT_LENGTH) : value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await postReview(newReview);
      const data = await fetchReviews();
      setReviews(data);
      setNewReview({ puntuacion: 0, comentario: "" });
      setShowModal(false);
      setCurrentPage(0);
    } catch {
      alert("Error al enviar la reseña.");
    } finally {
      setSubmitting(false);
    }
  };

  const averageRating = reviews.length
    ? reviews.reduce((sum, r) => sum + r.puntuacion, 0) / reviews.length
    : 0;

  const filtered =
    starFilter > 0
      ? reviews.filter((r) => r.puntuacion === starFilter)
      : reviews;

  const totalPages = Math.ceil(filtered.length / REVIEWS_PER_PAGE);
  const start = currentPage * REVIEWS_PER_PAGE;
  const paginated = filtered.slice(start, start + REVIEWS_PER_PAGE);

  return (
    <>
      {isAuthenticated && (
        <button
          className={styles.reviewButton}
          onClick={() => setShowModal(true)}
        >
          ¡Valóranos!
        </button>
      )}

      {loading && <p className={styles.message}>Cargando reseñas…</p>}
      {error && <p className={styles.error}>{error}</p>}

      {!loading && !error && (
        <>
          <div className={styles.average}>
            Media de reseñas: {averageRating.toFixed(1)}/5{" "}
            <span className={styles.averageStar}>★</span>
          </div>

          <div className={styles.filter}>
            <button
              className={starFilter === 0 ? styles.activeFilter : ""}
              onClick={() => {
                setStarFilter(0);
                setCurrentPage(0);
              }}
            >
              Todas
            </button>
            {[1, 2, 3, 4, 5].map((n) => (
              <button
                key={n}
                className={starFilter === n ? styles.activeFilter : ""}
                onClick={() => {
                  setStarFilter(n);
                  setCurrentPage(0);
                }}
              >
                {Array(n).fill("★").join("")}
              </button>
            ))}
          </div>

          <div className={styles.grid}>
            {paginated.map((rev) => (
              <ReviewCard key={rev.resena_id} review={rev} />
            ))}
          </div>

          {totalPages > 1 && (
            <div className={styles.pagination}>
              <button
                disabled={currentPage === 0}
                onClick={() => setCurrentPage((p) => p - 1)}
                className={styles.btn}
              >
                ‹ Anterior
              </button>
              <span>
                Página {currentPage + 1} de {totalPages}
              </span>
              <button
                disabled={currentPage === totalPages - 1}
                onClick={() => setCurrentPage((p) => p + 1)}
                className={styles.btn}
              >
                Siguiente ›
              </button>
            </div>
          )}
        </>
      )}

      {!isAuthenticated && !loading && !error && (
        <p className={styles.loginPrompt}>
          Inicia sesión para dejar tu reseña.
        </p>
      )}

      <ReviewFormModal
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        onSubmit={handleSubmit}
        review={newReview}
        onChange={handleChange}
        submitting={submitting}
        charCount={newReview.comentario.length}
        maxLength={MAX_COMMENT_LENGTH}
      />
    </>
  );
}
