const db = require("../config/db");

async function getAllResenas() {
  const result = await db.query(`
    SELECT r.resena_id,
           r.puntuacion,
           r.comentario,
           r.fecha_creacion,
           u.nombre AS author
    FROM public.resenas r
    JOIN public.usuarios u
      ON r.usuario_id = u.usuario_id
    ORDER BY r.fecha_creacion DESC
  `);
  return result.rows;
}

async function createResena({ usuario_id, puntuacion, comentario }) {
  const result = await db.query(`
    INSERT INTO public.resenas (usuario_id, puntuacion, comentario)
    VALUES ($1, $2, $3)
    RETURNING *
  `, [usuario_id, puntuacion, comentario]);
  return result.rows[0];
}

async function updateResena(id, { comentario, puntuacion }) {
  const result = await db.query(
    `UPDATE public.resenas
     SET comentario = $1, puntuacion = $2
     WHERE resena_id = $3
     RETURNING *`,
    [comentario, puntuacion, id]
  );
  return result.rows[0];
}

async function deleteResena(id) {
  await db.query(
    `DELETE FROM public.resenas WHERE resena_id = $1`,
    [id]
  );
}
module.exports = {
  getAllResenas,
  createResena,
  updateResena,
  deleteResena
};
