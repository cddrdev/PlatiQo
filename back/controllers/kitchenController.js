const db = require('../config/db');
const { markPrepared } = require('./pedidoController');

async function listPending(req, res) {
    try {
        const { rows } = await db.query(
            `SELECT
         p.pedido_id,
         p.usuario_id,
         p.fecha_pedido,
         p.estado,
         p.scanned_at,
         COALESCE(
           json_agg(
             json_build_object(
               'plato_id', pi.plato_id,
               'tipo', pi.tipo,
               'nombre', pi.nombre,
               'cantidad',   pi.cantidad,
               'precio_unitario', pi.precio_unitario
             )
           ) FILTER (WHERE pi.plato_id IS NOT NULL),
           '[]'
         ) AS items
       FROM pedidos p
       LEFT JOIN LATERAL (
         SELECT i.plato_id, 'normal' AS tipo, d.nombre, i.cantidad, i.precio_unitario
         FROM pedido_items i JOIN platos d ON d.plato_id = i.plato_id
         WHERE i.pedido_id = p.pedido_id
         UNION ALL
         SELECT i.plato_limitado_id, 'limitado', d.nombre, i.cantidad, i.precio_unitario
         FROM pedido_items_limitados i JOIN platos_limitados d ON d.plato_limitado_id = i.plato_limitado_id
         WHERE i.pedido_id = p.pedido_id
       ) pi ON TRUE
       WHERE p.scanned = TRUE
         AND p.estado <> 'preparado'
       GROUP BY
         p.pedido_id, p.usuario_id, p.fecha_pedido,
         p.estado, p.scanned_at
       ORDER BY p.scanned_at ASC`
        );
        res.json(rows);
    } catch (err) {
        console.error('Error al listar pedidos pendientes:', err);
        res
            .status(500)
            .json({ message: 'Error al obtener pedidos de cocina' });
    }
}

module.exports = {
    listPending,
    markPrepared
};
