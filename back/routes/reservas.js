const express = require("express");
const router = express.Router();
const db = require("../config/db");
const jwt = require("jsonwebtoken");

function verifyToken(req, res, next) {
    const authHeader = req.headers.authorization;
    if (!authHeader) {
        return res.status(401).json({ message: "Token no provisto." });
    }
    const token = authHeader.split(" ")[1];
    if (!token) {
        return res.status(401).json({ message: "Token mal formado." });
    }
    try {
        const payload = jwt.verify(token, process.env.JWT_SECRET);
        req.userId = payload.userId;
        next();
    } catch (err) {
        console.error(err);
        return res.status(401).json({ message: "Token inválido." });
    }
}

const MAX_PLAZAS_POR_FRANJA = 20;

router.get("/disponibilidad", verifyToken, async (req, res) => {
    const { fecha } = req.query;
    if (!fecha) {
        return res
            .status(400)
            .json({ message: "Debes enviar el parámetro ‘fecha’." });
    }

    try {
        const franjas = [];
        for (let hora = 12; hora <= 21; hora++) {
            const hh = String(hora).padStart(2, "0");
            franjas.push(`${hh}:00`);
        }

        const disponibilidad = [];

        for (const h of franjas) {
            const inicio = new Date(`${fecha}T${h}:00Z`); // UTC
            const fin = new Date(inicio.getTime() + 2 * 60 * 60 * 1000); // +2h

            const result = await db.query(
                `SELECT COALESCE(SUM(numero_personas), 0) AS ocupadas
         FROM reservas
         WHERE fecha_inicio >= $1
           AND fecha_inicio < $2`,
                [inicio.toISOString(), fin.toISOString()]
            );
            const ocupadas = parseInt(result.rows[0].ocupadas, 10);
            const libres = Math.max(MAX_PLAZAS_POR_FRANJA - ocupadas, 0);
            disponibilidad.push({ hora: h, libres });
        }

        return res.json(disponibilidad);
    } catch (err) {
        console.error(err);
        return res
            .status(500)
            .json({ message: "Error comprobando disponibilidad." });
    }
});

router.post("/", verifyToken, async (req, res) => {
    const { usuario_id, fecha_inicio, fecha_fin, numero_personas, notas } = req.body;

    if (
        !usuario_id ||
        !fecha_inicio ||
        !fecha_fin ||
        !numero_personas ||
        isNaN(numero_personas)
    ) {
        return res
            .status(400)
            .json({ message: "Faltan parámetros obligatorios." });
    }
    if (usuario_id !== req.userId) {
        return res
            .status(403)
            .json({ message: "No tienes permiso para crear esta reserva." });
    }

    try {
        const inicio = new Date(fecha_inicio);
        const hh = String(inicio.getUTCHours()).padStart(2, "0");
        const mm = String(inicio.getUTCMinutes()).padStart(2, "0");
        const horaFranja = `${hh}:${mm}`;

        const consultaOcupadas = await db.query(
            `SELECT COALESCE(SUM(numero_personas), 0) AS ocupadas
       FROM reservas
       WHERE fecha_inicio >= $1
         AND fecha_inicio < $2`,
            [fecha_inicio, fecha_fin]
        );
        const ocupadas = parseInt(consultaOcupadas.rows[0].ocupadas, 10);
        if (ocupadas + numero_personas > MAX_PLAZAS_POR_FRANJA) {
            return res
                .status(400)
                .json({ message: "Ya no quedan plazas libres en esa franja." });
        }

        const insertResult = await db.query(
            `INSERT INTO reservas
        (usuario_id, fecha_inicio, fecha_fin, numero_personas, notas)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING *`,
            [usuario_id, fecha_inicio, fecha_fin, numero_personas, notas || ""]
        );
        const reservaCreada = insertResult.rows[0];
        return res.status(201).json(reservaCreada);
    } catch (err) {
        console.error(err);
        return res.status(500).json({ message: "Error al crear la reserva." });
    }
});

module.exports = router;
