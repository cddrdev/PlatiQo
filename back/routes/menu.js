const express = require('express');
const router = express.Router();
const db = require('../config/db');

router.get('/limitados', async (req, res, next) => {
    try {
        const result = await db.query(`
      SELECT 
        pl.plato_limitado_id,
        pl.nombre,
        pl.descripcion,
        pl.foto_url,
        pl.precio,
        pl.categoria_id,
        c.nombre AS categoria_nombre
      FROM platos_limitados pl
      JOIN categorias c 
        ON pl.categoria_id = c.categoria_id
      ORDER BY pl.fecha_expiracion ASC
    `);

        const platos = result.rows.map((p) => ({
            ...p,
            categoria: { nombre: p.categoria_nombre },
            precio: p.precio
        }));

        res.json(platos);
    } catch (err) {
        next(err);
    }
});

module.exports = router;
