export default function chefOnly(req, res, next) {
    if (!req.user?.es_chef && !req.user?.es_admin) {
        return res.status(403).json({ message: 'Acceso sólo para cocina o administradores' });
    }
    next();
}
