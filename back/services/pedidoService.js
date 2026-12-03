const db = require('../config/db');

async function crearPedido(usuarioId, items) {
  try {
    await db.query('BEGIN');

    const { rows } = await db.query(
      `INSERT INTO pedidos (usuario_id)
       VALUES ($1)
       RETURNING pedido_id`,
      [usuarioId]
    );
    const pedidoId = rows[0].pedido_id;
    let total = 0;

    const insertNormal = `
      INSERT INTO pedido_items
        (pedido_id, plato_id, cantidad, precio_unitario)
      VALUES ($1, $2, $3, $4)
    `;
    const insertLimitado = `
      INSERT INTO pedido_items_limitados
        (pedido_id, plato_limitado_id, cantidad, precio_unitario)
      VALUES ($1, $2, $3, $4)
    `;

    for (const item of items) {
      const precio = parseFloat(item.price);
      total += precio * item.quantity;
      if (item.tipo === 'limitado') {
        await db.query(insertLimitado, [
          pedidoId,
          item.id,
          item.quantity,
          item.price
        ]);
      } else {
        await db.query(insertNormal, [
          pedidoId,
          item.id,
          item.quantity,
          item.price
        ]);
      }
    }

    const puntosGanados = Math.round(total * 10);

    await db.query(
      `UPDATE usuarios
         SET puntos = puntos + $1
       WHERE usuario_id = $2`,
      [puntosGanados, usuarioId]
    );

    await db.query('COMMIT');
    return { pedido_id: pedidoId };

  } catch (err) {
    await db.query('ROLLBACK');
    throw err;
  }
}

async function listarPedidos(usuarioId) {
  const { rows: pedidos } = await db.query(
    `SELECT pedido_id, usuario_id, fecha_pedido, estado, qr_code_url
     FROM pedidos
     WHERE usuario_id = $1
     ORDER BY fecha_pedido DESC`,
    [usuarioId]
  );

  const resultado = await Promise.all(
    pedidos.map(async pedido => {
      const { rows: items } = await db.query(
        `SELECT
           pi.plato_id,
           pi.cantidad,
           pi.precio_unitario,
           p.nombre,
           p.descripcion,
           p.foto_url
         FROM pedido_items pi
         JOIN platos p ON p.plato_id = pi.plato_id
         WHERE pi.pedido_id = $1`,
        [pedido.pedido_id]
      );
      const total = items.reduce(
        (sum, x) => sum + x.cantidad * parseFloat(x.precio_unitario),
        0
      );
      return { ...pedido, items, totalPrice: total };
    })
  );

  return resultado;
}

async function listarTodosPedidos() {
  const sql = `
    SELECT
      p.pedido_id AS id,
      u.nombre    AS usuario_nombre,
      p.fecha_pedido AS fecha,
      p.estado,
      -- calculamos el total de todos los items normales y limitados
      COALESCE(SUM(pi.cantidad * pi.precio_unitario), 0)
      + COALESCE(SUM(pl.cantidad * pl.precio_unitario), 0)
      AS total
    FROM pedidos p
    JOIN usuarios u
      ON p.usuario_id = u.usuario_id
    LEFT JOIN pedido_items pi
      ON pi.pedido_id = p.pedido_id
    LEFT JOIN pedido_items_limitados pl
      ON pl.pedido_id = p.pedido_id
    GROUP BY
      p.pedido_id,
      u.nombre,
      p.fecha_pedido,
      p.estado
    ORDER BY p.fecha_pedido DESC
  `;
  const { rows } = await db.query(sql);
  return rows.map(r => ({
    id: r.id,
    usuario: { nombre: r.usuario_nombre },
    fecha: r.fecha,
    estado: r.estado,
    total: parseFloat(r.total)
  }));
}

async function listarPlatosPorPedido(pedidoId) {
  const sql = `
    SELECT 
      pi.plato_id    AS id,
      p.nombre       AS nombre,
      p.foto_url     AS imagenurl,
      pi.cantidad    AS cantidad
    FROM pedido_items pi
    JOIN platos p
      ON pi.plato_id = p.plato_id
    WHERE pi.pedido_id = $1

    UNION ALL

    SELECT 
      pil.plato_limitado_id AS id,
      pl.nombre            AS nombre,
      pl.foto_url          AS imagenurl,
      pil.cantidad         AS cantidad
    FROM pedido_items_limitados pil
    JOIN platos_limitados pl
      ON pil.plato_limitado_id = pl.plato_limitado_id
    WHERE pil.pedido_id = $1
  `;
  const { rows } = await db.query(sql, [pedidoId]);
  return rows;
}

module.exports = { crearPedido, listarPedidos, listarTodosPedidos, listarPlatosPorPedido };
