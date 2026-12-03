const router = require('express').Router();
const auth = require('../middlewares/authMiddleware');
const { crearSesionPago } = require('../controllers/pagoController');

router.post('/create-checkout-session', auth, crearSesionPago);

module.exports = router;
