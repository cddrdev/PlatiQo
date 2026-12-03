import { useCallback, useEffect, useState } from "react";
import { useAuth } from "../../contexts/AuthContext";
import ConfirmModal from "./ConfirmModal";
import EditReviewModal from "./EditReviewModal";
import styles from "./Admin.module.css";
import { AiOutlineEdit } from 'react-icons/ai';

export default function ReviewsPanel() {
  const { token } = useAuth();
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [delId, setDelId] = useState(null);
  const [editReview, setEditReview] = useState(null);
  const [starFilter, setStarFilter] = useState(0);
  const [page, setPage] = useState(1);
  const ITEMS_PER_PAGE = 10;

  const loadReviews = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/resenas", {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error("Error al listar reseñas");
      setReviews(await res.json());
      setError("");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    loadReviews();
  }, [loadReviews]);

  const saveEdit = async (updated) => {
    try {
      const res = await fetch(`/api/resenas/${editReview.resena_id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(updated),
      });
      if (!res.ok) throw new Error("No se pudo actualizar");
      await loadReviews();
    } catch (err) {
      alert(err.message);
    }
  };

  const confirmDelete = async () => {
    try {
      const res = await fetch(`/api/resenas/${delId}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error("No se pudo eliminar");
      await loadReviews();
    } catch (err) {
      alert(err.message);
    } finally {
      setDelId(null);
    }
  };

  const filtered =
    starFilter > 0
      ? reviews.filter((r) => r.puntuacion === starFilter)
      : reviews;

  const totalPages = Math.ceil(filtered.length / ITEMS_PER_PAGE);
  const start = (page - 1) * ITEMS_PER_PAGE;
  const paginated = filtered.slice(start, start + ITEMS_PER_PAGE);

  return (
    <div className={styles.panel}>
      <div className={styles.headerRow}>
        <h2 className={styles.title}>Reseñas</h2>
        <select
          className={styles.search}
          value={starFilter}
          onChange={(e) => {
            setStarFilter(Number(e.target.value));
            setPage(1);
          }}
        >
          <option value={0}>Todas las reseñas</option>
          <option value={1}>★</option>
          <option value={2}>★★</option>
          <option value={3}>★★★</option>
          <option value={4}>★★★★</option>
          <option value={5}>★★★★★</option>
        </select>
      </div>

      {loading && <p>Cargando reseñas…</p>}
      {error && <p className={styles.error}>{error}</p>}

      {!loading && !error && (
        <>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>ID</th>
                <th>Comentario</th>
                <th>Puntuación</th>
                <th>Autor</th>
                <th>Fecha</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {paginated.map((rev) => (
                <tr key={rev.resena_id}>
                  <td>{rev.resena_id}</td>
                  <td>{rev.comentario}</td>
                  <td>{rev.puntuacion}</td>
                  <td>{rev.author}</td>
                  <td>{new Date(rev.fecha_creacion).toLocaleString()}</td>
                  <td>
                    <div className={styles.actions}>
                      <button
                        className={`${styles.btn} ${styles.edit}`}
                        onClick={() => setEditReview(rev)}
                      >
                        <AiOutlineEdit size={20} />
                      </button>
                      <button
                        className={`${styles.btn} ${styles.delete}`}
                        onClick={() => setDelId(rev.resena_id)}
                      >
                        [X]
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {totalPages > 1 && (
            <div className={styles.pagination}>
              <button
                disabled={page === 1}
                onClick={() => setPage((p) => p - 1)}
                className={styles.btn}
              >
                Prev
              </button>
              {[...Array(totalPages)].map((_, i) => (
                <button
                  key={i + 1}
                  className={`${styles.btn} ${
                    page === i + 1 ? styles.active : ""
                  }`}
                  onClick={() => setPage(i + 1)}
                >
                  {i + 1}
                </button>
              ))}
              <button
                disabled={page === totalPages}
                onClick={() => setPage((p) => p + 1)}
                className={styles.btn}
              >
                Next
              </button>
            </div>
          )}
        </>
      )}

      <EditReviewModal
        isOpen={!!editReview}
        review={editReview}
        onClose={() => setEditReview(null)}
        onSave={saveEdit}
      />

      <ConfirmModal
        isOpen={delId != null}
        message="¿Eliminar esta reseña?"
        onConfirm={confirmDelete}
        onCancel={() => setDelId(null)}
      />
    </div>
  );
}
