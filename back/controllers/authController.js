const userService = require("../services/userService");
const bcrypt = require("bcrypt");
const generateToken = require("../utils/generateToken");
const fs = require("fs");
const path = require("path");
const axios = require("axios");
require("dotenv").config();

async function register(req, res) {
  const { nombre, email, password, telefono, direccion, captcha } = req.body;

  if (!nombre || !email || !password || !captcha) {
    return res.status(400).json({ message: "Faltan datos obligatorios." });
  }

  try {
    const secretKey = process.env.RECAPTCHA_SECRET_KEY;
    const url = `https://www.google.com/recaptcha/api/siteverify`;
    const params = new URLSearchParams();
    params.append("secret", secretKey);
    params.append("response", captcha);

    const googleRes = await axios.post(url, params);
    const { success, score, action } = googleRes.data;

    if (!success) {
      return res.status(400).json({ message: "Captcha inválido." });
    }
    if (action !== "register") {
      return res.status(400).json({ message: "Acción de captcha no válida." });
    }
    if (score < 0.5) {
      return res
        .status(400)
        .json({ message: "Actividad sospechosa detectada (score bajo)." });
    }
  } catch (err) {
    console.error("Error validando captcha:", err);
    return res.status(500).json({ message: "Error validando captcha." });
  }

  const existEmail = await userService.findUserByEmail(email);
  if (existEmail) {
    return res.status(409).json({ message: "Email ya registrado." });
  }
  const tel = telefono?.trim();
  if (tel) {
    const existPhone = await userService.findUserByPhone(tel);
    if (existPhone) {
      return res.status(409).json({ message: "Teléfono ya registrado." });
    }
  }

  try {
    const hashedPassword = await bcrypt.hash(password, 10);
    const user = await userService.createUser({
      nombre,
      email,
      password: hashedPassword,
      telefono: tel,
      direccion,
    });
    const token = generateToken({
      usuario_id: user.id,
      email: user.email,
      es_admin: user.es_admin,
    });
    return res.status(201).json({ user, token });
  } catch (err) {
    if (err.code === "23505") {
      if (err.constraint === "usuarios_email_key") {
        return res.status(409).json({ message: "Email ya registrado." });
      }
      if (err.constraint === "usuarios_telefono_key") {
        return res.status(409).json({ message: "Teléfono ya registrado." });
      }
    }
    console.error("Error creando usuario:", err);
    return res.status(500).json({ message: "Error del servidor." });
  }
}

async function login(req, res) {
  const { email, password, captcha } = req.body;

  if (!email || !password || !captcha) {
    return res.status(400).json({ message: "Faltan datos obligatorios." });
  }

  try {
    const secretKey = process.env.RECAPTCHA_SECRET_KEY;
    const url = `https://www.google.com/recaptcha/api/siteverify`;
    const params = new URLSearchParams();
    params.append("secret", secretKey);
    params.append("response", captcha);

    const googleRes = await axios.post(url, params);
    const { success, score, action } = googleRes.data;

    if (!success) {
      return res.status(400).json({ message: "Captcha inválido." });
    }
    if (action !== "login") {
      return res.status(400).json({ message: "Acción de captcha no válida." });
    }
    if (score < 0.5) {
      return res
        .status(400)
        .json({ message: "Actividad sospechosa detectada (score bajo)." });
    }
  } catch (err) {
    console.error("Error validando captcha:", err);
    return res.status(500).json({ message: "Error validando captcha." });
  }

  try {
    const user = await userService.findUserByEmail(email);
    if (!user) {
      return res.status(401).json({ message: "Credenciales inválidas." });
    }
    const match = await bcrypt.compare(password, user.password_hash);
    if (!match) {
      return res.status(401).json({ message: "Credenciales inválidas." });
    }
    const token = generateToken({
      usuario_id: user.id,
      email: user.email,
      es_admin: user.es_admin,
      es_waiter: user.es_waiter,
    });
    delete user.password_hash;
    return res.json({
      user: { ...user, es_waiter: user.es_waiter },
      token,
    });
  } catch (err) {
    console.error("Error en login:", err);
    return res.status(500).json({ message: "Error en el servidor." });
  }
}

async function getProfile(req, res) {
  const user = await userService.findUserById(req.user.usuario_id);
  return res.json({ user });
}

async function updateProfile(req, res) {
  const { nombre, telefono, direccion } = req.body;
  const user = await userService.updateUserProfile({
    usuario_id: req.user.usuario_id,
    nombre,
    telefono,
    direccion,
  });
  return res.json({ user });
}

async function uploadPhoto(req, res) {
  if (!req.file) {
    return res.status(400).json({ message: "Falta archivo." });
  }
  const usuario_id = req.user.usuario_id;
  const fotoUrl = `/uploads/${req.file.filename}`;
  const prev = (await userService.findUserById(usuario_id)).foto_perfil_url;
  if (prev) {
    const prevPath = path.join(__dirname, "..", prev);
    if (fs.existsSync(prevPath)) fs.unlinkSync(prevPath);
  }
  const user = await userService.updateUserPhoto(usuario_id, fotoUrl);
  return res.json({ user });
}

module.exports = {
  register,
  login,
  getProfile,
  updateProfile,
  uploadPhoto,
};
