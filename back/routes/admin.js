const express = require('express');
const router = express.Router();
const authMiddleware = require('../middlewares/authMiddleware');
const adminOnly = require('../middlewares/adminOnly');
const uploadPlato = require('../middlewares/uploadPlato');
const adminCtrl = require('../controllers/adminController');
const { cambiarPermisoCamarero } = require('../controllers/camareroController');
const {
    getAllPedidos,
    getPedidoPlatosAdmin
} = require('../controllers/adminPedidoController');
const {
    getPopularDishes,
    getRevenueByMonth,
    getOrdersByDay
} = require('../controllers/adminMetricsController');

router.use(authMiddleware, adminOnly);

router.get('/categorias', adminCtrl.getCategories);
router.post('/categorias', adminCtrl.addCategory);
router.put('/categorias/:id', adminCtrl.updateCategory);
router.delete('/categorias/:id', adminCtrl.deleteCategory);

router.get('/usuarios', adminCtrl.listUsers);
router.put('/usuarios/:id', adminCtrl.updateUser);
router.put('/usuarios/:id/camarero', cambiarPermisoCamarero);
router.delete('/usuarios/:id', adminCtrl.deleteUser);

router.get('/platos', adminCtrl.listPlatos);
router.post('/platos', uploadPlato.single('foto'), adminCtrl.createPlato);
router.put('/platos/:id', uploadPlato.single('foto'), adminCtrl.updatePlato);
router.delete('/platos/:id', adminCtrl.deletePlato);

router.get('/platos-limitados', uploadPlato.single('foto'), adminCtrl.listPlatosLimitados);
router.post('/platos-limitados', uploadPlato.single('foto'), adminCtrl.createPlatoLimitado);
router.put('/platos-limitados/:id', uploadPlato.single('foto'), adminCtrl.updatePlatoLimitado);
router.delete('/platos-limitados/:id', adminCtrl.deletePlatoLimitado);

router.get('/pedidos', getAllPedidos);
router.get('/pedidos/:id/platos', getPedidoPlatosAdmin);

router.get('/metrics/popular-dishes', getPopularDishes);
router.get('/metrics/revenue-by-month', getRevenueByMonth);
router.get('/metrics/orders-by-day', getOrdersByDay);

module.exports = router;
