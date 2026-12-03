const express = require('express');
const { listPending } = require('../controllers/kitchenController');
const { markPrepared } = require('../controllers/pedidoController');
const authenticateJWT = require('../middlewares/authMiddleware');
const chefOnly = require('../middlewares/chefOnly').default;

const router = express.Router();

router.use(authenticateJWT, chefOnly);

router.get('/pendientes', listPending);

router.post('/:id/preparado', markPrepared);

module.exports = router;
