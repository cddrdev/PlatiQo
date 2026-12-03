const jwt = require('jsonwebtoken');

const audience = 'platiqo-camareros';

function clave() {
  const secret = process.env.WAITER_TOKEN_SECRET;
  if (!secret || secret.length < 32 || secret === process.env.JWT_SECRET || secret === process.env.QR_SECRET) {
    return null;
  }
  return secret;
}

function crearSesionCamarero(usuarioId) {
  const secret = clave();
  if (!secret) return null;
  return jwt.sign({}, secret, { audience, subject: String(usuarioId), expiresIn: '8h' });
}

function verificarSesionCamarero(req, res, next) {
  const secret = clave();
  if (!secret) return res.status(503).json({ message: 'El acceso móvil aún no está configurado.' });
  const token = /^Bearer ([^ ]+)$/.exec(req.get('Authorization') ?? '')?.[1];
  if (!token) return res.status(401).json({ message: 'Inicia sesión con tu cuenta de camarero.' });
  try {
    const { sub } = jwt.verify(token, secret, { audience, algorithms: ['HS256'] });
    const id = Number(sub);
    if (!Number.isInteger(id) || id < 1 || id > 2147483647) throw new Error('Identificador inválido');
    req.camareroId = id;
  } catch {
    return res.status(401).json({ message: 'La sesión ha caducado o no es válida. Vuelve a entrar.' });
  }
  next();
}

module.exports = { crearSesionCamarero, verificarSesionCamarero };
