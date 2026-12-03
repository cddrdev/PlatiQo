import { useState, useEffect } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import Header from "../../components/Common/Header";
import Footer from "../../components/Common/Footer";
import ThemeToggle from "../../components/Common/ThemeToggle";
import BackToTop from "../../components/Common/BackToTop";
import Notification from "../../components/Common/Notification";
import Modal from "../../components/Common/Modal";
import { useCart } from "../../contexts/CartContext";
import { useAuth } from "../../contexts/AuthContext";
import CartItemCard from "../../components/Pedido/CartItemCard";
import QRModal from "../../components/Pedido/QRModal";
import {
  crearPedido,
  crearSesionPago,
  obtenerPedido,
  obtenerPedidoPorSesion,
} from "../../services/pedidoService";
import styles from "./Pedido.module.css";
import Chatbot from "../../components/Common/Chatbot.jsx";

export default function Pedido() {
  const { cartItems, increment, decrement, removeItem, totalPrice, clearCart } =
    useCart();
  const { token, fetchProfile } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(false);
  const [mensaje, setMensaje] = useState(null);
  const [tipoMensaje, setTipoMensaje] = useState(null);

  const [chooseModalOpen, setChooseModalOpen] = useState(false);
  const [confirmLocalOpen, setConfirmLocalOpen] = useState(false);

  const [qrModalOpen, setQrModalOpen] = useState(false);
  const [qrUrl, setQrUrl] = useState("");
  const [comprobandoPago, setComprobandoPago] = useState(false);
  const [reintentoPago, setReintentoPago] = useState(0);

  const parametrosPago = new URLSearchParams(location.search);
  const sesionPago = parametrosPago.get("success") === "true"
    ? parametrosPago.get("session_id")
    : null;

  useEffect(() => {
    if (!sesionPago || !token) {
      setComprobandoPago(false);
      return;
    }

    const controller = new AbortController();
    let siguienteConsulta;
    let intentos = 0;
    const plazo = setTimeout(() => {
      controller.abort();
      clearTimeout(siguienteConsulta);
      setComprobandoPago(false);
      setMensaje("El pago sigue pendiente de confirmación. Puedes volver a comprobarlo.");
      setTipoMensaje("warning");
    }, 15000);

    setComprobandoPago(true);
    setMensaje(null);

    const comprobarPago = async () => {
      intentos += 1;
      try {
        const pedido = await obtenerPedidoPorSesion(sesionPago, token, controller.signal);
        if (controller.signal.aborted) return;

        if (pedido.pago_confirmado !== true && intentos < 6) {
          siguienteConsulta = setTimeout(comprobarPago, 2000);
          return;
        }

        clearTimeout(plazo);
        setComprobandoPago(false);
        if (pedido.pago_confirmado !== true) {
          setMensaje("El pago sigue pendiente de confirmación. Puedes volver a comprobarlo.");
          setTipoMensaje("warning");
          return;
        }

        clearCart();
        setMensaje(pedido.qr_url ? "Pago confirmado. Aquí tienes tu código QR:" : "Pago confirmado.");
        setTipoMensaje("success");
        if (pedido.qr_url) {
          setQrUrl(pedido.qr_url);
          setQrModalOpen(true);
        }
        fetchProfile();

        const params = new URLSearchParams(location.search);
        params.delete("success");
        params.delete("session_id");
        navigate({ pathname: location.pathname, search: params.toString(), hash: location.hash }, { replace: true });
      } catch {
        if (controller.signal.aborted) return;
        clearTimeout(plazo);
        setComprobandoPago(false);
        setMensaje("No se pudo comprobar el pago. Puedes volver a intentarlo.");
        setTipoMensaje("error");
      }
    };

    comprobarPago();
    return () => {
      controller.abort();
      clearTimeout(plazo);
      clearTimeout(siguienteConsulta);
    };
  }, [sesionPago, reintentoPago, token, clearCart, fetchProfile, navigate, location.pathname, location.search, location.hash]);

  const crearPedidoDelCarrito = () => {
    const items = cartItems.map(({ id, tipo, quantity, price }) => ({
      id,
      tipo,
      quantity,
      price,
    }));
    return crearPedido(items, token);
  };

  const confirmPagoLocal = async () => {
    setConfirmLocalOpen(false);
    setLoading(true);

    try {
      const pedidoId = await crearPedidoDelCarrito();
      const data = await obtenerPedido(pedidoId, token);

      if (data.qr_url) {
        setMensaje("Pedido registrado. Aquí tienes tu código QR:");
        setTipoMensaje("success");
        setQrUrl(data.qr_url);
        setQrModalOpen(true);
        clearCart();
        await fetchProfile();
      } else {
        setMensaje("Error generando el QR.");
        setTipoMensaje("error");
      }
    } catch (err) {
      console.error("Error procesando el pedido:", err);
      setMensaje(err.message);
      setTipoMensaje("error");
    } finally {
      setLoading(false);
    }
  };

  const handlePlaceOrder = async (metodo) => {
    setMensaje(null);
    setTipoMensaje(null);

    if (!cartItems.length) {
      setMensaje("No hay artículos en el carrito.");
      setTipoMensaje("warning");
      return;
    }

    if (metodo === "local") {
      setChooseModalOpen(false);
      return setConfirmLocalOpen(true);
    }

    setChooseModalOpen(false);
    setLoading(true);
    try {
      const pedidoId = await crearPedidoDelCarrito();
      const checkoutUrl = await crearSesionPago(pedidoId, token);
      window.location.href = checkoutUrl;
    } catch (e) {
      console.error(e);
      setMensaje(e.message);
      setTipoMensaje("error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <div className="appWrapper">
        <div className="content">
          <Header />
          <Chatbot />
          <div className={styles.page}>
            <main className={styles.content}>
              <h2>Tu Pedido</h2>
              {mensaje && (
                <Notification
                  message={mensaje}
                  type={tipoMensaje}
                  onClose={() => setMensaje(null)}
                />
              )}
              {sesionPago && (
                <div role="status">
                  {!token ? (
                    <p>Inicia sesión con la cuenta del pedido para comprobar el pago.</p>
                  ) : comprobandoPago ? (
                    <p>Comprobando el pago…</p>
                  ) : (
                    <button
                      type="button"
                      className={styles.placeOrderBtn}
                      onClick={() => setReintentoPago((intento) => intento + 1)}
                    >
                      Volver a comprobar el pago
                    </button>
                  )}
                </div>
              )}

              {cartItems.length > 0 && (
                <>
                  <div className={styles.list}>
                    {cartItems.map((item) => (
                      <CartItemCard
                        key={`${item.tipo}-${item.id}`}
                        item={item}
                        onIncrement={() => increment(item)}
                        onDecrement={() => decrement(item)}
                        onRemove={() => removeItem(item)}
                      />
                    ))}
                  </div>
                  <div className={styles.summary}>
                    <span className={styles.total}>
                      Total: €{totalPrice.toFixed(2)}
                    </span>
                    <button
                      className={`${styles.placeOrderBtn} ${
                        loading ? styles.loading : ""
                      }`}
                      onClick={() => setChooseModalOpen(true)}
                      disabled={loading || Boolean(sesionPago)}
                    >
                      {loading ? "Procesando…" : "Realizar pedido"}
                    </button>
                  </div>
                </>
              )}

              {cartItems.length === 0 && !qrModalOpen && (
                <div className={styles.empty}>
                  <p>No hay artículos en el carrito.</p>
                  <Link to="/menu" className={styles.emptyCartLink}>
                    Ir al menú
                  </Link>
                </div>
              )}
            </main>
          </div>

          <Modal
            isOpen={chooseModalOpen}
            title="¿Cómo deseas pagar?"
            onClose={() => setChooseModalOpen(false)}
          >
            <div className={styles.modalButtons}>
              <button
                className={styles.localPayBtn}
                onClick={() => handlePlaceOrder("local")}
                disabled={loading}
              >
                Pago en restaurante
              </button>
              <button
                className={styles.onlinePayBtn}
                onClick={() => handlePlaceOrder("online")}
                disabled={loading}
              >
                Pagar ahora
              </button>
            </div>
          </Modal>

          <Modal
            isOpen={confirmLocalOpen}
            title="Confirmación de pago en restaurante"
            onClose={() => setConfirmLocalOpen(false)}
          >
            <p>¿Estás seguro de que deseas pagar en el restaurante?</p>
            <div className={styles.modalButtons}>
              <button
                className={styles.localPayBtn}
                onClick={confirmPagoLocal}
                disabled={loading}
              >
                Sí, confirmar
              </button>
              <button
                className={styles.onlinePayBtn}
                onClick={() => setConfirmLocalOpen(false)}
                disabled={loading}
              >
                No, cancelar
              </button>
            </div>
          </Modal>

          <QRModal
            isOpen={qrModalOpen}
            qrUrl={qrUrl}
            onClose={() => setQrModalOpen(false)}
          />

          <ThemeToggle />
          <BackToTop />
        </div>
        <Footer />
      </div>
    </>
  );
}
