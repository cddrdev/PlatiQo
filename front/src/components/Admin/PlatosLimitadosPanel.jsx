import { useCallback, useEffect, useState } from "react";
import { useAuth } from "../../contexts/AuthContext";
import {
  listPlatosLimitados,
  createPlatoLimitado,
  updatePlatoLimitado,
  deletePlatoLimitado,
  listCategories,
} from "../../services/adminService";
import NewPlatoLimitadoModal from "./NewPlatoLimitadoModal";
import EditPlatoLimitadoModal from "./EditPlatoLimitadoModal";
import ConfirmModal from "./ConfirmModal";
import styles from "./Admin.module.css";
import { AiOutlineEdit } from 'react-icons/ai';

import { formatInterval } from "./formatInterval";

export default function PlatosLimitadosPanel() {
  const { token } = useAuth();
  const [platos, setPlatos] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [newOpen, setNewOpen] = useState(false);
  const [editPlato, setEditPlato] = useState(null);
  const [delId, setDelId] = useState(null);
  const [search, setSearch] = useState("");
  const [filterCat, setFilterCat] = useState("");
  const [page, setPage] = useState(1);
  const [modalContent, setModalContent] = useState(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [cats, pls] = await Promise.all([
        listCategories(token),
        listPlatosLimitados(token),
      ]);
      setCategories(cats);
      setPlatos(pls);
      setError("");
    } catch (err) {
      setError(err.message || "Error al cargar datos");
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    if (token) loadData();
  }, [loadData, token]);

  if (loading) return <p>Cargando platos limitados…</p>;
  if (error) return <p className={styles.error}>{error}</p>;

  const filtered = platos.filter((p) => {
    const bySearch =
      p.nombre.toLowerCase().includes(search.toLowerCase()) ||
      p.descripcion.toLowerCase().includes(search.toLowerCase());
    const byCat = filterCat ? String(p.categoria_id) === filterCat : true;
    return bySearch && byCat;
  });

  const itemsPerPage = 10;
  const totalPages = Math.ceil(filtered.length / itemsPerPage) || 1;
  const start = (page - 1) * itemsPerPage;
  const paginated = filtered.slice(start, start + itemsPerPage);

  return (
    <div className={styles.panel}>
      <div className={styles["panel-header"]}>
        <div className={styles.headerLeft}>
          <h2 className={styles.title}>Platos Limitados</h2>
          <input
            className={styles.search}
            type="text"
            placeholder="Buscar platos limitados..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
          />
          <select
            className={styles.search}
            value={filterCat}
            onChange={(e) => {
              setFilterCat(e.target.value);
              setPage(1);
            }}
          >
            <option value="">Todas las categorías</option>
            {categories.map((c) => (
              <option key={c.categoria_id} value={c.categoria_id}>
                {c.nombre}
              </option>
            ))}
          </select>
        </div>
        <button
          className={`${styles.btn} ${styles.add}`}
          onClick={() => setNewOpen(true)}
        >
          + Nuevo Plato Limitado
        </button>
      </div>

      {paginated.length === 0 ? (
        <p>No hay platos limitados que coincidan.</p>
      ) : (
        <table className={styles.table}>
          <thead>
            <tr>
              <th>ID</th>
              <th>Nombre</th>
              <th>Descripción</th>
              <th>Precio</th>
              <th>Comensales</th>
              <th>Foto</th>
              <th>Tiempo</th>
              <th>Palabras Clave</th>
              <th>Categoría</th>
              <th>Expira</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {paginated.map((p) => {
              const cat = categories.find(
                (c) => c.categoria_id === p.categoria_id
              );
              const keywords = Array.isArray(p.palabras_clave)
                ? p.palabras_clave.join(", ")
                : "";
              return (
                <tr key={p.id || p.plato_limitado_id}>
                  <td>{p.id || p.plato_limitado_id}</td>
                  <td>{p.nombre}</td>
                  <td>
                    <button
                      className={styles.viewBtn}
                      onClick={() =>
                        setModalContent({
                          title: "Descripción",
                          text: p.descripcion,
                        })
                      }
                    >
                      Ver
                    </button>
                  </td>
                  <td>{p.precio ? `${p.precio} €` : "—"}</td>
                  <td>{p.comensales}</td>
                  <td>
                    <img
                      src={p.foto_url}
                      alt={p.nombre}
                      style={{ width: "60px", borderRadius: "4px" }}
                    />
                  </td>
                  <td>{formatInterval(p.tiempo_preparacion)}</td>
                  <td>
                    <button
                      className={styles.viewBtn}
                      onClick={() =>
                        setModalContent({
                          title: "Palabras Clave",
                          text: keywords,
                        })
                      }
                    >
                      Ver
                    </button>
                  </td>
                  <td>{cat ? cat.nombre : "-"}</td>
                  <td>{new Date(p.fecha_expiracion).toLocaleString()}</td>
                  <td>
                    <div className={styles.actions}>
                      <button
                        className={`${styles.btn} ${styles.edit}`}
                        onClick={() => setEditPlato(p)}
                      >
                        <AiOutlineEdit size={20} />
                      </button>
                      <button
                        className={`${styles.btn} ${styles.delete}`}
                        onClick={() => setDelId(p.plato_limitado_id)}
                      >
                        [X]
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      )}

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

      <NewPlatoLimitadoModal
        isOpen={newOpen}
        categories={categories}
        onClose={() => setNewOpen(false)}
        onSave={async (fd) => {
          await createPlatoLimitado(token, fd);
          await loadData();
          setNewOpen(false);
        }}
      />

      <EditPlatoLimitadoModal
        isOpen={!!editPlato}
        plato={editPlato}
        categories={categories}
        onClose={() => setEditPlato(null)}
        onSave={async (fd) => {
          await updatePlatoLimitado(token, editPlato.plato_limitado_id, fd);
          await loadData();
          setEditPlato(null);
        }}
      />

      <ConfirmModal
        isOpen={!!delId}
        message="¿Eliminar plato limitado?"
        onConfirm={async () => {
          await deletePlatoLimitado(token, delId);
          await loadData();
          setDelId(null);
        }}
        onCancel={() => setDelId(null)}
      />

      {modalContent && (
        <div
          className={styles.modalBackdrop}
          onClick={(e) => e.target === e.currentTarget && setModalContent(null)}
        >
          <div className={styles.modal}>
            <button
              className={styles.modalClose}
              onClick={() => setModalContent(null)}
            >
              ×
            </button>
            <h3 className={styles.modalTitle}>{modalContent.title}</h3>
            <p>{modalContent.text}</p>
          </div>
        </div>
      )}
    </div>
  );
}
