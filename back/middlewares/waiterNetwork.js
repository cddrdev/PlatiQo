const { BlockList, isIP } = require('node:net');

function normalizarIp(ip = '') {
  return /^::ffff:(\d+\.\d+\.\d+\.\d+)$/i.exec(ip)?.[1] ?? ip;
}

function familia(ip) {
  return isIP(ip) === 6 ? 'ipv6' : 'ipv4';
}

function configurarRedes(valor) {
  const redes = new BlockList();
  for (const entrada of valor.split(',')) {
    const [ip, prefijo, extra] = entrada.trim().split('/');
    if (!isIP(ip) || extra !== undefined) throw new Error('Red de camareros inválida');
    if (prefijo === undefined) redes.addAddress(ip, familia(ip));
    else {
      if (!/^\d+$/.test(prefijo) || Number(prefijo) === 0) throw new Error('Prefijo de red inválido');
      redes.addSubnet(ip, Number(prefijo), familia(ip));
    }
  }
  return redes;
}

let redes;
module.exports = function waiterNetwork(req, res, next) {
  const configuracion = process.env.WAITER_ALLOWED_NETWORKS?.trim();
  const proxy = normalizarIp(process.env.WAITER_TRUSTED_PROXY_IP?.trim());
  if (!configuracion || (proxy && !isIP(proxy))) {
    return res.status(503).json({ message: 'El acceso móvil aún no está configurado.' });
  }

  try {
    redes ??= configurarRedes(configuracion);
  } catch {
    return res.status(503).json({ message: 'El acceso móvil aún no está configurado.' });
  }

  const origen = normalizarIp(req.socket.remoteAddress);
  const ip = proxy && origen === proxy
    ? normalizarIp(req.get('X-Platiqo-Client-IP')?.trim())
    : origen;
  if (!isIP(ip) || (proxy && ip === proxy) || !redes.check(ip, familia(ip))) {
    return res.status(403).json({ message: 'Conéctate a la red del personal del restaurante.' });
  }
  next();
};
