import { useCallback, useEffect, useState } from "react";
import { useAuth } from "../../contexts/AuthContext";
import {
  fetchCategories,
  createCategory,
  updateCategory,
  deleteCategory,
} from "../../services/adminService";
import CreateCategoryModal from "./CreateCategoryModal";
import EditCategoryModal from "./EditCategoryModal";
import ConfirmModal from "./ConfirmModal";
import styles from "./Admin.module.css";
import { AiOutlineEdit } from 'react-icons/ai';

export default function CategoriesPanel() {
  const { token } = useAuth();
  const [cats, setCats] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showCreate, setShowCreate] = useState(false);
  const [editCat, setEditCat] = useState(null);
  const [delCat, setDelCat] = useState(null);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const data = await fetchCategories(token);
      setCats(data.sort((a, b) => a.categoria_id - b.categoria_id));
      setError(null);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    load();
  }, [load]);

  const handleCreate = async (data) => {
    await createCategory(token, data);
    load();
  };
  const handleUpdate = async (id, data) => {
    await updateCategory(token, id, data);
    load();
  };
  const handleDelete = async (id) => {
    await deleteCategory(token, id);
    load();
  };

  if (loading) return <p>Cargando categorías…</p>;
  if (error) return <p className={styles.error}>{error}</p>;

  const filtered = cats.filter(
    (c) =>
      c.nombre.toLowerCase().includes(search.toLowerCase()) ||
      (c.descripcion || "").toLowerCase().includes(search.toLowerCase())
  );
  const itemsPerPage = 10;
  const totalPages = Math.ceil(filtered.length / itemsPerPage);
  const start = (page - 1) * itemsPerPage;
  const paginated = filtered.slice(start, start + itemsPerPage);

  return (
    <div className={styles.panel}>
      <div className={styles["panel-header"]}>
        <div className={styles.headerLeft}>
          <h2 className={styles.title}>Categorías</h2>
          <input
            className={styles.search}
            type="text"
            placeholder="Buscar categorías..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
          />
        </div>
        <button
          className={`${styles.btn} ${styles.add}`}
          onClick={() => setShowCreate(true)}
        >
          + Nueva
        </button>
      </div>

      <table className={styles.table}>
        <thead>
          <tr>
            <th>ID</th>
            <th>Nombre</th>
            <th>Descripción</th>
            <th>Acciones</th>
          </tr>
        </thead>
        <tbody>
          {paginated.map((cat) => (
            <tr key={cat.categoria_id}>
              <td>{cat.categoria_id}</td>
              <td>{cat.nombre}</td>
              <td>{cat.descripcion}</td>
              <td>
                <div className={styles.actions}>
                  <button
                    className={`${styles.btn} ${styles.small} ${styles.edit}`}
                    onClick={() => setEditCat(cat)}
                  >
                    <AiOutlineEdit size={20} />
                  </button>
                  <button
                    className={`${styles.btn} ${styles.delete} ${styles.small}`}
                    onClick={() => setDelCat(cat)}
                  >
                    [X]
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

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
            className={`${styles.btn} ${page === i + 1 ? styles.active : ""}`}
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

      <CreateCategoryModal
        isOpen={showCreate}
        onClose={() => setShowCreate(false)}
        onCreate={handleCreate}
      />
      <EditCategoryModal
        isOpen={!!editCat}
        category={editCat}
        onClose={() => setEditCat(null)}
        onUpdate={handleUpdate}
      />
      <ConfirmModal
        isOpen={!!delCat}
        message={`¿Eliminar "${delCat?.nombre}"?`}
        onConfirm={() => handleDelete(delCat.categoria_id)}
        onCancel={() => setDelCat(null)}
      />
    </div>
  );
}
