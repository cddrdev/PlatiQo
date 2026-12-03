const express = require('express')
const router = express.Router()
const { getCategoriesPublic } = require('../controllers/categoryController')

router.get('/', getCategoriesPublic)

module.exports = router
