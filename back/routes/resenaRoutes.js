const { Router } = require('express');
const resenaController = require('../controllers/resenaController');
const authMiddleware = require('../middlewares/authMiddleware');
const adminOnly = require('../middlewares/adminOnly');

const router = Router();

router.get('/', resenaController.listResenas);
router.post('/', authMiddleware, resenaController.addResena);
router.get('/', resenaController.listResenas);
router.post('/', authMiddleware, resenaController.addResena);
router.put('/:id', authMiddleware, adminOnly, resenaController.editResena);
router.delete('/:id', authMiddleware, adminOnly, resenaController.removeResena);

module.exports = router;
