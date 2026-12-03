const { crearPedido, listarPedidos } = require('../services/pedidoService');
const db = require('../config/db');
const generarQrPedido = require('../utils/generarQrPedido');

async function postPedido(req, res) {
    try {
        const usuarioId = req.user.usuario_id;
        const items = req.body.items;

        if (!items?.length) {
            return res.status(400).json({ message: "No hay artículos en el carrito." });
        }

        const result = await crearPedido(usuarioId, items);
        const pedidoId = result.pedido_id;

        try {
            const qrDataUrl = await generarQrPedido(pedidoId);
            await db.query(
                `UPDATE pedidos
           SET qr_code_data = $1
         WHERE pedido_id = $2`,
                [qrDataUrl, pedidoId]
            );
            console.log(`✅ QR generado para pedido ${pedidoId}`);
        } catch (qrErr) {
            console.error('❌ Error generando o guardando QR:', qrErr);
        }

        res.status(201).json({ pedidoId });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: "Error 500: No se pudo crear el pedido." });
    }
}

async function getPedidos(req, res, next) {
    try {
        const usuarioId = req.user.usuario_id;
        const pedidos = await listarPedidos(usuarioId);
        res.json({ pedidos });
    } catch (err) {
        next(err);
    }
}

async function markPrepared(req, res) {
    const { id } = req.params;
    try {
        const { rowCount } = await db.query(
            `UPDATE pedidos
         SET estado = 'preparado'
       WHERE pedido_id = $1 AND scanned = TRUE`,
            [id]
        );
        if (!rowCount) return res.status(404).json({ message: 'Comanda no encontrada.' });
        res.json({ success: true });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: "Error 500: No se pudo actualizar el estado del pedido." });
    }
}

async function listUserQRCodes(req, res) {
    const usuarioId = req.user.usuario_id;
    try {
        const { rows } = await db.query(
            `SELECT
         pedido_id    AS id,
         qr_code_data AS qrUrl,
         scanned,
         scanned_at   AS scannedAt
       FROM pedidos
      WHERE usuario_id = $1
      ORDER BY pedido_id DESC`,
            [usuarioId]
        );
        res.json(rows);
    } catch (err) {
        console.error("Error listando QR del usuario:", err);
        res.status(500).json({ message: "Error interno listando tus QR." });
    }
}

module.exports = {
    postPedido,
    getPedidos,
    markPrepared,
    listUserQRCodes
};
