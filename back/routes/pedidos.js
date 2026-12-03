const express = require('express');
const router = express.Router();
const db = require('../config/db');
const authMiddleware = require('../middlewares/authMiddleware');
const { postPedido, getPedidos, listUserQRCodes } = require('../controllers/pedidoController');
const { consultarPago } = require('../services/pagoService');

router.use(authMiddleware);

router.post('/', postPedido);

router.get('/', getPedidos);

router.get('/mis-codigos', listUserQRCodes);


router.get('/:id', async (req, res) => {
  const pedidoId = req.params.id;
  const { rows } = await db.query(
    `SELECT estado,
                qr_code_data AS qr_url
           FROM pedidos
          WHERE pedido_id = $1 AND usuario_id = $2`,
    [pedidoId, req.user.usuario_id]
  );
  if (!rows.length) return res.status(404).json({ message: 'Pedido no encontrado' });
  res.set('Cache-Control', 'no-store');
  res.json(rows[0]);
});

router.get('/session/:sessionId', async (req, res) => {
  res.set('Cache-Control', 'no-store');
  try {
    const pago = await consultarPago(req.params.sessionId, req.user.usuario_id);
    if (!pago) return res.status(404).json({ message: 'No encontrado' });
    return res.json(pago);
  } catch (error) {
    console.error('Error al comprobar el pago:', error.code || error.name);
    return res.status(503).json({ message: 'No se pudo comprobar el pago. Vuelve a intentarlo.' });
  }
});

module.exports = router;
