module.exports = function adminOnly(req, res, next) {
  if (!req.user?.es_admin) {
    return res.status(403).json({ message: 'Prohibido: solo administradores' });
  }
  next();
};