const express = require('express');
const router = express.Router();
const adminCtrl = require('../controllers/adminController');

router.get('/', adminCtrl.listPlatos);

router.get('/platos', async (req, res) => {
  const platos = await platoService.findAllPlatos();
  res.json(platos);
});

module.exports = router;
