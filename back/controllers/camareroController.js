const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const userService = require('../services/userService');
const { crearSesionCamarero } = require('../middlewares/waiterSession');
const { registrarComanda, actualizarPermisoCamarero } = require('../services/camareroService');

const hashDeComprobacion = bcrypt.hashSync('sin-credenciales', 10);

function idValido(valor) {
  return (typeof valor === 'number' || typeof valor === 'string') &&
    /^\d+$/.test(String(valor)) && Number(valor) > 0 && Number(valor) <= 2147483647;
}

async function iniciarSesion(req, res) {
  const { email, password } = req.body ?? {};
  if (typeof email !== 'string' || typeof password !== 'string' ||
      !email.trim() || email.length > 254 || !password || Buffer.byteLength(password) > 72) {
    return res.status(400).json({ message: 'Introduce tu correo y contraseña.' });
  }
  const usuario = await userService.findUserByEmail(email.trim());
  const autorizado = await bcrypt.compare(password, usuario?.password_hash ?? hashDeComprobacion);
  if (!autorizado || !usuario?.es_waiter) {
    return res.status(401).json({ message: 'Credenciales inválidas o cuenta sin acceso de camarero.' });
  }
  const token = crearSesionCamarero(usuario.id);
  if (!token) return res.status(503).json({ message: 'El acceso móvil aún no está configurado.' });
  return res.json({ token, camarero: { id: usuario.id, nombre: usuario.nombre } });
}

async function validarQr(req, res) {
  const { qrToken, confirmarPagoLocal } = req.body ?? {};
  let pedidoId;
  try {
    if (typeof qrToken !== 'string' || qrToken.length > 2048) throw new Error('QR inválido');
    const { orderId } = jwt.verify(qrToken, process.env.QR_SECRET, { algorithms: ['HS256'] });
    if (!idValido(orderId)) throw new Error('Pedido inválido');
    pedidoId = Number(orderId);
  } catch {
    return res.status(400).json({ message: 'El QR es inválido o ha caducado.' });
  }
  const resultado = await registrarComanda(pedidoId, req.camareroId, confirmarPagoLocal === true);
  if (!resultado.autorizado) {
    return res.status(403).json({ message: 'Esta cuenta ya no tiene acceso de camarero.' });
  }
  if (resultado.registrado) return res.json({ pedidoId, message: 'Comanda enviada a cocina.' });
  if (resultado.pago_local && confirmarPagoLocal !== true) {
    return res.status(409).json({ code: 'PAGO_LOCAL', message: 'Confirma que el cliente ha pagado en el restaurante.' });
  }
  return res.status(409).json({ message: 'El pedido ya se utilizó o no tiene un pago confirmado.' });
}

async function cambiarPermisoCamarero(req, res) {
  const { activo } = req.body ?? {};
  if (!idValido(req.params.id) || typeof activo !== 'boolean') {
    return res.status(400).json({ message: 'El usuario o el permiso no es válido.' });
  }
  const resultado = await actualizarPermisoCamarero(Number(req.params.id), activo, req.user.usuario_id);
  if (!resultado.autorizado) return res.status(403).json({ message: 'Acceso de administración requerido.' });
  if (!resultado.usuario) return res.status(404).json({ message: 'Usuario no encontrado.' });
  return res.json(resultado.usuario);
}

module.exports = { iniciarSesion, validarQr, cambiarPermisoCamarero };
