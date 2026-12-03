const router = require('express').Router();
const waiterNetwork = require('../middlewares/waiterNetwork');
const waiterAppCheck = require('../middlewares/waiterAppCheck');
const { verificarSesionCamarero } = require('../middlewares/waiterSession');
const { iniciarSesion, validarQr } = require('../controllers/camareroController');

router.use(waiterNetwork, (req, res, next) => {
  res.set('Cache-Control', 'no-store');
  next();
});
router.post('/sesion', waiterAppCheck, iniciarSesion);
router.post('/qr', verificarSesionCamarero, waiterAppCheck, validarQr);

module.exports = router;
