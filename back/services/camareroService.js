const db = require('../config/db');

async function registrarComanda(pedidoId, camareroId, confirmarPagoLocal) {
  const { rows: [resultado] } = await db.query(
    `WITH camarero AS (
       SELECT usuario_id FROM usuarios
       WHERE usuario_id = $2 AND es_waiter = TRUE
       FOR SHARE
     ), comanda AS (
       UPDATE pedidos p
       SET scanned = TRUE, scanned_at = now(), scanned_by = camarero.usuario_id,
           estado = 'pagado',
           metodo_pago = CASE WHEN p.estado = 'pendiente' THEN 'local' ELSE p.metodo_pago END
       FROM camarero
       WHERE p.pedido_id = $1 AND p.scanned IS NOT TRUE
         AND (p.estado = 'pagado' OR
              ($3 AND p.estado = 'pendiente' AND p.stripe_session_id IS NULL))
       RETURNING p.pedido_id
     )
     SELECT EXISTS (SELECT 1 FROM camarero) AS autorizado,
            EXISTS (SELECT 1 FROM comanda) AS registrado,
            EXISTS (SELECT 1 FROM pedidos WHERE pedido_id = $1 AND scanned IS NOT TRUE
                    AND estado = 'pendiente' AND stripe_session_id IS NULL) AS pago_local`,
    [pedidoId, camareroId, confirmarPagoLocal]
  );
  return resultado;
}

async function actualizarPermisoCamarero(usuarioId, activo, administradorId) {
  const { rows: [resultado] } = await db.query(
    `WITH administrador AS (
       SELECT usuario_id FROM usuarios WHERE usuario_id = $3 AND es_admin = TRUE
     ), usuario AS (
       UPDATE usuarios SET es_waiter = $2
       WHERE usuario_id = $1 AND EXISTS (SELECT 1 FROM administrador)
       RETURNING usuario_id AS id, es_waiter
     )
     SELECT EXISTS (SELECT 1 FROM administrador) AS autorizado,
            (SELECT row_to_json(usuario) FROM usuario) AS usuario`,
    [usuarioId, activo, administradorId]
  );
  return resultado;
}

module.exports = { registrarComanda, actualizarPermisoCamarero };
