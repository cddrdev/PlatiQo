import React, { useState, useEffect, useRef } from "react";
import { useAuth } from "../../contexts/AuthContext";
import styles from "./Reviews.module.css";
import ReviewFormModal from "../reviews/ReviewFormModal";
import { fetchReviews, postReview } from "../../services/reviewService";

const MAX_COMMENT_LENGTH = 300;

export default function Reviews() {
  const { isAuthenticated } = useAuth();
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showModal, setShowModal] = useState(false);

  const [newReview, setNewReview] = useState({ puntuacion: 0, comentario: "" });
  const [submitting, setSubmitting] = useState(false);

  const modalRef = useRef();

  useEffect(() => {
    fetchReviews()
      .then((data) => {
        setReviews(data);
        setLoading(false);
      })
      .catch((err) => {
        console.error(err);
        setError("No se pudieron cargar las reseñas.");
        setLoading(false);
      });
  }, []);

  useEffect(() => {
    function handleClickOutside(e) {
      if (modalRef.current && !modalRef.current.contains(e.target)) {
        setShowModal(false);
      }
    }
    if (showModal) document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [showModal]);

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
    } catch {
      alert("Error al enviar la reseña.");
    } finally {
      setSubmitting(false);
    }
  };

  const latestThree = reviews.slice(0, 3);

  return (
    <section id="reviews" className={styles.reviews}>
      <div className={styles.container}>
        <h2 className={styles.title}>Reseñas de Nuestros Clientes</h2>

        {isAuthenticated && (
          <button
            className={styles.reviewButton}
            onClick={() => setShowModal(true)}
          >
            ¡Valóranos!
          </button>
        )}

        {loading && <p>Cargando reseñas…</p>}
        {error && <p className={styles.error}>{error}</p>}

        {!loading && !error && (
          <>
            <div className={styles.grid}>
              {latestThree.map((rev) => (
                <div key={rev.resena_id} className={`${styles.card} card`}>
                  <p className={styles.text}>"{rev.comentario}"</p>
                  <span className={styles.author}>– {rev.author}</span>
                  <div className={styles.stars}>
                    {Array.from({ length: rev.puntuacion }).map((_, i) => (
                      <span key={`fill-${i}`}>★</span>
                    ))}
                    {Array.from({ length: 5 - rev.puntuacion }).map((_, i) => (
                      <span key={`empty-${i}`}>☆</span>
                    ))}
                  </div>
                </div>
              ))}
            </div>

            {reviews.length > 3 && (
              <div className={styles.moreWrapper}>
                <button
                  className={styles.reviewButton}
                  onClick={() => (window.location.href = "/reseñas")}
                >
                  Ver más reseñas
                </button>
              </div>
            )}
          </>
        )}

        {!isAuthenticated && !loading && !error && (
          <p className={styles.loginPrompt}>
            Inicia sesión para dejar tu propia reseña.
          </p>
        )}
      </div>

      <ReviewFormModal
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        onSubmit={handleSubmit}
        review={newReview}
        onChange={handleChange}
        submitting={submitting}
        charCount={newReview.comentario.length}
        maxLength={MAX_COMMENT_LENGTH}
        modalRef={modalRef}
      />
    </section>
  );
}
