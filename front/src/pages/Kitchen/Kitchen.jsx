import { useCallback, useEffect, useState } from "react";
import Header from "../../components/Common/Header";
import Footer from "../../components/Common/Footer";
import ThemeToggle from "../../components/Common/ThemeToggle";
import BackToTop from "../../components/Common/BackToTop";
import Modal from "../../components/Common/Modal";
import styles from "./Kitchen.module.css";
import { useAuth } from "../../contexts/AuthContext";
import { marcarPedidoPreparado, obtenerPedidosPendientes } from "../../services/pedidoService";

export default function KitchenPage() {
  const [orders, setOrders] = useState([]);
  const [error, setError] = useState(null);
  const [markingId, setMarkingId] = useState(null);
  const [confirmId, setConfirmId] = useState(null);
  const [showConfirm, setShowConfirm] = useState(false);
  const { token } = useAuth();

  const fetchPending = useCallback(async (signal) => {
    setError(null);
    if (!token) {
      setOrders([]);
      setError("Debes iniciar sesión para ver los pedidos de cocina.");
      return;
    }

    try {
      const data = await obtenerPedidosPendientes(token, signal);
      if (!signal?.aborted) setOrders(Array.isArray(data) ? data : data.pedidos || []);
    } catch (e) {
      if (!signal?.aborted) {
        setOrders([]);
        setError(e.message);
      }
    }
  }, [token]);

  useEffect(() => {
    const controller = new AbortController();
    const actualizar = () => fetchPending(controller.signal);
    actualizar();
    if (!token) return;

    const interval = setInterval(actualizar, 5000);
    return () => {
      clearInterval(interval);
      controller.abort();
    };
  }, [fetchPending, token]);

  const onClickPrepare = (id) => {
    setConfirmId(id);
    setShowConfirm(true);
  };

  const handleConfirm = async () => {
    setShowConfirm(false);
    setMarkingId(confirmId);
    try {
      await marcarPedidoPreparado(confirmId, token);
      await fetchPending();
    } catch (e) {
      setError(e.message);
    } finally {
      setMarkingId(null);
      setConfirmId(null);
    }
  };

  const handleCancel = () => {
    setShowConfirm(false);
    setConfirmId(null);
  };

  return (
    <div className="appWrapper">
      <div className="content">
        <div className={styles.page}>
          <Header />
          <main className={styles.main}>
            <h1 className={styles.title}>Pedidos en Cocina</h1>

            {error && <p className={styles.empty}>{error}</p>}

            {orders.length === 0 && !error ? (
              <p className={styles.empty}>No hay pedidos pendientes.</p>
            ) : (
              <div className={styles.orderList}>
                {orders.map((o) => (
                  <div key={o.pedido_id} className={styles.orderCard}>
                    <div className={styles.orderHeader}>
                      <h2>Pedido #{o.pedido_id}</h2>
                      <time dateTime={o.scanned_at}>
                        {new Date(o.scanned_at).toLocaleTimeString()}
                      </time>
                    </div>
                    <ul className={styles.itemList}>
                      {Array.isArray(o.items) && o.items.length > 0 ? (
                        o.items.map((item) => (
                          <li key={`${item.tipo}-${item.plato_id}`} className={styles.item}>
                            <span>
                              {item.nombre} × {item.cantidad}
                            </span>
                            <span>{Number(item.precio_unitario).toFixed(2)}€</span>
                          </li>
                        ))
                      ) : (
                        <li className={styles.item}>
                          <em>No hay ítems registrados.</em>
                        </li>
                      )}
                    </ul>
                    <button
                      className={styles.markButton}
                      onClick={() => onClickPrepare(o.pedido_id)}
                      disabled={markingId === o.pedido_id}
                    >
                      {markingId === o.pedido_id
                        ? "Procesando..."
                        : "Marcar como preparado"}
                    </button>
                  </div>
                ))}
              </div>
            )}
          </main>
          <ThemeToggle />
          <BackToTop />

          <Modal
            isOpen={showConfirm}
            title="Confirmar preparación"
            onClose={handleCancel}
          >
            <p>
              ¿Seguro que quieres marcar el pedido <strong>#{confirmId}</strong>{" "}
              como preparado?
            </p>
            <div
              style={{
                display: "flex",
                justifyContent: "flex-end",
                gap: "1rem",
                marginTop: "1rem",
              }}
            >
              <button onClick={handleCancel} className={styles.cancelButton}>
                Cancelar
              </button>
              <button onClick={handleConfirm} className={styles.markButton}>
                Confirmar
              </button>
            </div>
          </Modal>
        </div>
      </div>
      <Footer />
    </div>
  );
}
