import React, { useEffect, useState } from "react";
import { getPedidos, getPedidoPlatos } from "../../services/adminService";
import styles from "./Admin.module.css";

export default function PedidosPanel() {
  const [pedidos, setPedidos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedPlatos, setSelectedPlatos] = useState([]);

  const [page, setPage] = useState(1);
  const itemsPerPage = 10;

  useEffect(() => {
    const token = localStorage.getItem("token");
    getPedidos(token)
      .then((data) => setPedidos(data))
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  }, []);

  const start = (page - 1) * itemsPerPage;
  const pagePedidos = pedidos.slice(start, start + itemsPerPage);
  const totalPages = Math.ceil(pedidos.length / itemsPerPage);

  const verPlatos = async (pedidoId) => {
    const token = localStorage.getItem("token");
    try {
      const data = await getPedidoPlatos(token, pedidoId);
      setSelectedPlatos(data);
      setModalOpen(true);
    } catch (err) {
      console.error(err);
    }
  };

  if (loading) return <p>Cargando pedidos…</p>;
  if (!pedidos.length) return <p>No hay pedidos registrados.</p>;

  return (
    <div className={styles.panel}>
      <h2 className={styles.panelTitle}>Pedidos</h2>
      <table className={styles.table}>
        <thead>
          <tr>
            <th>ID</th>
            <th>Usuario</th>
            <th>Fecha</th>
            <th>Total</th>
            <th>Acciones</th>
          </tr>
        </thead>
        <tbody>
          {pagePedidos.map((p) => (
            <tr key={p.id}>
              <td>{p.id}</td>
              <td>{p.usuario.nombre}</td>
              <td>{new Date(p.fecha).toLocaleString()}</td>
              <td>{p.total.toFixed(2)} €</td>
              <td>
                <button
                  className={styles.platosBtn}
                  onClick={() => verPlatos(p.id)}
                >
                  Ver platos
                </button>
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
      )}

      {modalOpen && (
        <div
          className={styles.modalBackdrop}
          onClick={() => setModalOpen(false)}
        >
          <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
            <button
              className={styles.modalClose}
              onClick={() => setModalOpen(false)}
            >
              ×
            </button>
            <h3 className={styles.modalTitle}>Platos del pedido</h3>
            <div className={styles.modalForm}>
              {selectedPlatos.map((plato) => (
                <div key={plato.id} className={styles.platoCard}>
                  <img
                    src={plato.imagenurl || undefined}
                    alt={plato.nombre}
                  />
                  <p className="nombre">{plato.nombre}</p>
                  <p className="cantidad">Cantidad: {plato.cantidad}</p>
                </div>
              ))}
            </div>
            <div className={styles.modalActions}>
              <button
                className={styles.platosBtn}
                onClick={() => setModalOpen(false)}
              >
                Cerrar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
