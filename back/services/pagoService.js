const stripe = require('../config/stripe');
const db = require('../config/db');
const generarQrPedido = require('../utils/generarQrPedido');

function esPagoConfirmado(sesion) {
  return sesion.mode === 'payment' && sesion.status === 'complete' &&
    (sesion.payment_status === 'paid' ||
     (sesion.payment_status === 'no_payment_required' && sesion.amount_total === 0));
}

async function registrarPagoConfirmado(sesion) {
  const pedidoId = sesion.metadata?.pedidoId;
  if (!pedidoId || !esPagoConfirmado(sesion)) return;

  const qrUrl = await generarQrPedido(pedidoId);
  await db.query(
    `UPDATE pedidos
       SET estado = 'pagado', qr_code_data = $1
     WHERE pedido_id = $2 AND stripe_session_id = $3
       AND (estado IS NULL OR estado NOT IN ('pagado', 'preparado'))`,
    [qrUrl, pedidoId, sesion.id]
  );
}

async function buscarPedidoPorSesion(sesionId, usuarioId) {
  const { rows: [pedido] } = await db.query(
    `SELECT pedido_id, estado, qr_code_data AS qr_url
     FROM pedidos
     WHERE stripe_session_id = $1 AND usuario_id = $2`,
    [sesionId, usuarioId]
  );
  return pedido;
}

async function consultarPago(sesionId, usuarioId) {
  let pedido = await buscarPedidoPorSesion(sesionId, usuarioId);
  if (!pedido) return null;

  if (pedido.estado !== 'pagado') {
    const sesion = await stripe.checkout.sessions.retrieve(sesionId, {}, { timeout: 5000, maxNetworkRetries: 0 });
    if (sesion.id !== sesionId || sesion.metadata?.pedidoId !== String(pedido.pedido_id) || !esPagoConfirmado(sesion)) {
      return { estado: pedido.estado, pago_confirmado: false, qr_url: null };
    }

    if (pedido.estado !== 'preparado') {
      await registrarPagoConfirmado(sesion);
      pedido = await buscarPedidoPorSesion(sesionId, usuarioId);
      if (!pedido) return null;
    }
  }

  const confirmado = pedido.estado === 'pagado' || pedido.estado === 'preparado';
  return { estado: pedido.estado, pago_confirmado: confirmado, qr_url: confirmado ? pedido.qr_url : null };
}

module.exports = { consultarPago, registrarPagoConfirmado };
