const db = require('../config/db');

async function findAllLimitados() {
    const { rows } = await db.query(`
    SELECT
      plato_limitado_id AS plato_limitado_id,
      nombre,
      descripcion,
      foto_url,
      comensales,
      tiempo_preparacion,
      palabras_clave,
      fecha_expiracion,
      categoria_id,
      precio
    FROM platos_limitados
    ORDER BY plato_limitado_id DESC
  `);
    return rows;
}

async function findLimitadoById(id) {
    const { rows } = await db.query(
        `SELECT * FROM platos_limitados WHERE plato_limitado_id = $1`,
        [id]
    );
    return rows[0];
}

async function createLimitado(data) {
    const {
        nombre,
        descripcion,
        foto_url,
        comensales,
        tiempo_preparacion,
        palabras_clave,
        categoria_id,
        fecha_expiracion,
        precio,
    } = data;
    const { rows } = await db.query(
        `INSERT INTO platos_limitados
         (nombre, descripcion, foto_url, comensales,
          tiempo_preparacion, palabras_clave, categoria_id,
          fecha_expiracion, precio)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)
         RETURNING *`,
        [
            nombre,
            descripcion,
            foto_url,
            comensales,
            tiempo_preparacion,
            JSON.stringify(palabras_clave || []),
            categoria_id,
            fecha_expiracion,
            precio,
        ]
    );
    return rows[0];

}

async function updateLimitado(id, data) {
    const {
        nombre,
        descripcion,
        foto_url,
        comensales,
        tiempo_preparacion,
        palabras_clave,
        categoria_id,
        fecha_expiracion,
        precio
    } = data;
    const { rows } = await db.query(
        `
    UPDATE platos_limitados SET
      nombre = $1,
      descripcion = $2,
      foto_url = $3,
      comensales = $4,
      tiempo_preparacion = $5,
      palabras_clave = $6,
      categoria_id = $7,
      fecha_expiracion = $8,
      precio = $9
    WHERE plato_limitado_id = $10
    RETURNING plato_limitado_id AS id
    `,
        [
            nombre,
            descripcion,
            foto_url,
            comensales,
            tiempo_preparacion,
            JSON.stringify(palabras_clave || []),
            categoria_id,
            fecha_expiracion,
            precio,
            id,
        ]
    );
    return rows[0];
}

async function deleteLimitado(id) {
    await db.query(
        `DELETE FROM platos_limitados WHERE plato_limitado_id = $1`,
        [id]
    );
}

module.exports = {
    findAllLimitados,
    findLimitadoById,
    createLimitado,
    updateLimitado,
    deleteLimitado,
};
