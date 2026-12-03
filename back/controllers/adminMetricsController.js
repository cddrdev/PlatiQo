const db = require('../config/db');

async function getPopularDishes(req, res, next) {
  try {
    const sql = `
      SELECT
        p.nombre,
        COALESCE(pi_sum.total_cantidad, 0)
        + COALESCE(pil_sum.total_cantidad, 0) AS total_cantidad
      FROM platos p
      /* subtotal de items normales */
      LEFT JOIN (
        SELECT plato_id, SUM(cantidad) AS total_cantidad
        FROM pedido_items
        GROUP BY plato_id
      ) pi_sum ON p.plato_id = pi_sum.plato_id
      /* subtotal de items limitados */
      LEFT JOIN (
        SELECT plato_limitado_id AS plato_id, SUM(cantidad) AS total_cantidad
        FROM pedido_items_limitados
        GROUP BY plato_limitado_id
      ) pil_sum ON p.plato_id = pil_sum.plato_id
      ORDER BY total_cantidad DESC
      LIMIT 10
    `;
    const { rows } = await db.query(sql);
    res.json(rows);
  } catch (err) {
    next(err);
  }
}

async function getRevenueByMonth(req, res, next) {
  try {
    const sql = `
      SELECT
        DATE_TRUNC('month', p.fecha_pedido)::date AS mes,
        SUM(pi.cantidad * pi.precio_unitario
          + COALESCE(pil.cantidad * pil.precio_unitario,0)
        ) AS total_revenue
      FROM pedidos p
      LEFT JOIN pedido_items pi
        ON p.pedido_id = pi.pedido_id
      LEFT JOIN pedido_items_limitados pil
        ON p.pedido_id = pil.pedido_id
      WHERE DATE_PART('year', p.fecha_pedido)=DATE_PART('year', CURRENT_DATE)
      GROUP BY mes
      ORDER BY mes
    `;
    const { rows } = await db.query(sql);
    res.json(rows);
  } catch (err) {
    next(err);
  }
}

async function getOrdersByDay(req, res, next) {
  try {
    const sql = `
      SELECT
        DATE(p.fecha_pedido)::date AS fecha,
        COUNT(*) AS count
      FROM pedidos p
      WHERE p.fecha_pedido >= CURRENT_DATE - INTERVAL '29 days'
      GROUP BY fecha
      ORDER BY fecha
    `;
    const { rows } = await db.query(sql);
    res.json(rows);
  } catch (err) {
    next(err);
  }
}

module.exports = {
  getPopularDishes,
  getRevenueByMonth,
  getOrdersByDay
};
