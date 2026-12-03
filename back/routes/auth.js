const express = require('express')
const router = express.Router()
const { register, login, getProfile, updateProfile, uploadPhoto } = require('../controllers/authController')
const authMiddleware = require('../middlewares/authMiddleware')
const upload = require('../middlewares/upload')

router.post('/register', register)
router.post('/login', login)
router.get('/profile', authMiddleware, getProfile)
router.put('/profile', authMiddleware, updateProfile)
router.post('/profile/photo', authMiddleware, upload.single('photo'), uploadPhoto)

module.exports = router
