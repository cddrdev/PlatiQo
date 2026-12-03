const db = require('../config/db');

async function findAllPlatos() {
    const r = await db.query(
        `SELECT
         plato_id    AS id,
         nombre,
         descripcion,
         foto_url,
         comensales,
         tiempo_preparacion,
         palabras_clave,
         categoria_id,
         precio
       FROM platos
       ORDER BY plato_id`
    );
    return r.rows;
}

async function findPlatoById(id) {
    const r = await db.query(
        `SELECT foto_url FROM platos WHERE plato_id = $1`,
        [id]
    );
    return r.rows[0] || {};
}

async function createPlato({
    nombre,
    descripcion,
    foto_url,
    comensales,
    tiempo_preparacion,
    palabras_clave,
    categoria_id,
    precio
}) {
    const r = await db.query(
        `INSERT INTO platos
         (nombre, descripcion, foto_url, comensales, tiempo_preparacion, palabras_clave, categoria_id, precio)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8)
       RETURNING
         plato_id AS id,
         nombre, descripcion, foto_url, comensales,
         tiempo_preparacion, palabras_clave, categoria_id, precio`,
        [
            nombre,
            descripcion,
            foto_url,
            comensales,
            tiempo_preparacion,
            JSON.stringify(palabras_clave),
            categoria_id,
            precio
        ]
    );
    return r.rows[0];
}

async function updatePlatoById(
    id,
    {
        nombre,
        descripcion,
        foto_url,
        comensales,
        tiempo_preparacion,
        palabras_clave,
        categoria_id,
        precio
    }
) {
    const fields = [];
    const vals = [];
    let idx = 1;

    if (foto_url !== undefined) {
        fields.push(`foto_url = $${idx++}`);
        vals.push(foto_url);
    }

    fields.push(`nombre = $${idx++}`, `descripcion = $${idx++}`);
    vals.push(nombre, descripcion);

    fields.push(`comensales = $${idx++}`, `tiempo_preparacion = $${idx++}`);
    vals.push(comensales, tiempo_preparacion);

    fields.push(`palabras_clave = $${idx++}`, `categoria_id = $${idx++}`);
    vals.push(JSON.stringify(palabras_clave), categoria_id);

    fields.push(`precio = $${idx++}`);
    vals.push(precio);

    const query = `
      UPDATE platos
      SET ${fields.join(", ")}
      WHERE plato_id = $${idx}
      RETURNING
        plato_id AS id,
        nombre, descripcion, foto_url, comensales,
        tiempo_preparacion, palabras_clave, categoria_id, precio
    `;
    vals.push(id);

    const r = await db.query(query, vals);
    return r.rows[0];
}

async function deletePlatoById(id) {
    await db.query(`DELETE FROM platos WHERE plato_id = $1`, [id]);
}

module.exports = {
    findAllPlatos,
    findPlatoById,
    createPlato,
    updatePlatoById,
    deletePlatoById
};
