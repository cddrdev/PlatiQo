const express = require('express');
const router = express.Router();
const { generarRecomendacion } = require("../controllers/iaController");

router.post("/", generarRecomendacion);
module.exports = router;
