const QRCode = require('qrcode');
const jwt = require('jsonwebtoken');

function generarQrPedido(pedidoId) {
  const token = jwt.sign({ orderId: pedidoId }, process.env.QR_SECRET, { expiresIn: '2h' });
  return QRCode.toDataURL(token);
}

module.exports = generarQrPedido;
