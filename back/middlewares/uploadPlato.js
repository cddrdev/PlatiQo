const multer = require('multer');
const path = require('path');
const fs = require('fs');

const uploadsDir = path.join(__dirname, '..', 'uploads-platos');
if (!fs.existsSync(uploadsDir)) fs.mkdirSync(uploadsDir);

const storage = multer.diskStorage({
  destination: uploadsDir,
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname);
    cb(null, `${req.user.usuario_id}-${Date.now()}${ext}`);
  }
});

const fileFilter = (req, file, cb) => {
  cb(null, file.mimetype.startsWith('image/'));
};

module.exports = multer({ storage, fileFilter });
