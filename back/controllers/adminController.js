const categoryService = require('../services/categoryService');
const userService = require('../services/userService');
const platoService = require('../services/platoService');
const platosLimitadosService = require('../services/platosLimitadosService');
const fs = require('fs');
const path = require('path');

async function getCategories(req, res) {
  const cats = await categoryService.listCategories();
  res.json({ categories: cats });
}

async function addCategory(req, res) {
  const { nombre, descripcion } = req.body;
  const cat = await categoryService.createCategory({ nombre, descripcion });
  res.status(201).json({ category: cat });
}

async function updateCategory(req, res) {
  const id = req.params.id;
  const { nombre, descripcion } = req.body;
  const cat = await categoryService.updateCategory(id, { nombre, descripcion });
  res.json({ category: cat });
}

async function deleteCategory(req, res) {
  await categoryService.deleteCategory(req.params.id);
  res.status(204).end();
}

async function listUsers(req, res) {
  const users = await userService.findAllUsers();
  res.json(users);
}

async function updateUser(req, res) {
  const id = parseInt(req.params.id, 10);
  const data = req.body;
  const u = await userService.updateUserById(id, data);
  res.json(u);
}

async function deleteUser(req, res) {
  const id = parseInt(req.params.id, 10);
  await userService.deleteUserById(id);
  res.status(204).end();
}

async function listPlatos(req, res) {
  const platos = await platoService.findAllPlatos();
  res.json(platos);
}

async function createPlato(req, res) {
  const {
    nombre,
    descripcion,
    comensales,
    tiempo_preparacion,
    palabras_clave,
    categoria_id
  } = req.body;
  const foto_url = req.file ? `/uploads-platos/${req.file.filename}` : null;
  const keywords = palabras_clave
    ? palabras_clave.split(',').map(s => s.trim()).filter(Boolean)
    : [];
  const precio = parseFloat(req.body.precio);
  if (isNaN(precio)) {
    return res.status(400).json({ error: "Precio inválido" });
  }
  const nuevo = await platoService.createPlato({
    nombre,
    descripcion,
    foto_url,
    comensales: parseInt(comensales, 10),
    tiempo_preparacion,
    palabras_clave: keywords,
    categoria_id: parseInt(categoria_id, 10),
    precio
  });
  res.status(201).json(nuevo);
}

async function updatePlato(req, res) {
  const id = parseInt(req.params.id, 10);
  if (req.file) {
    const existing = await platoService.findPlatoById(id);
    if (existing.foto_url) {
      const prevPath = path.join(__dirname, '..', existing.foto_url);
      if (fs.existsSync(prevPath)) fs.unlinkSync(prevPath);
    }
  }
  const {
    nombre,
    descripcion,
    comensales,
    tiempo_preparacion,
    palabras_clave,
    categoria_id
  } = req.body;
  const foto_url = req.file ? `/uploads-platos/${req.file.filename}` : undefined;
  const keywords = palabras_clave
    ? palabras_clave.split(',').map(s => s.trim()).filter(Boolean)
    : [];
  const precio = parseFloat(req.body.precio);
  if (isNaN(precio)) {
    return res.status(400).json({ error: "Precio inválido" });
  }
  const actualizado = await platoService.updatePlatoById(id, {
    nombre,
    descripcion,
    foto_url,
    comensales: parseInt(comensales, 10),
    tiempo_preparacion,
    palabras_clave: keywords,
    categoria_id: parseInt(categoria_id, 10),
    precio
  });
  res.json(actualizado);
}

async function deletePlato(req, res) {
  const id = parseInt(req.params.id, 10);
  await platoService.deletePlatoById(id);
  res.status(204).end();
}

async function listPlatosLimitados(req, res, next) {
  try {
    const list = await platosLimitadosService.findAllLimitados();
    res.json(list);
  } catch (err) {
    next(err);
  }
}

async function createPlatoLimitado(req, res, next) {
  try {
    const foto_url = req.file
      ? `/uploads-platos/${req.file.filename}`
      : null;
    const precio = parseFloat(req.body.precio);
    if (isNaN(precio)) {
      return res.status(400).json({ error: "Precio inválido" });
    }
    const keywords = req.body.palabras_clave
      ? req.body.palabras_clave
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean)
      : [];
    const nuevo = await platosLimitadosService.createLimitado({
      nombre: req.body.nombre,
      descripcion: req.body.descripcion,
      foto_url,
      comensales: parseInt(req.body.comensales, 10),
      tiempo_preparacion: req.body.tiempo_preparacion,
      palabras_clave: keywords,
      categoria_id: parseInt(req.body.categoria_id, 10),
      fecha_expiracion: req.body.fecha_expiracion,
      precio: req.body.precio
    });
    res.status(201).json(nuevo);
  } catch (err) {
    next(err);
  }
}

async function updatePlatoLimitado(req, res, next) {
  try {
    const id = parseInt(req.params.id, 10);
    let foto_url;
    if (req.file) {
      const existing = await platosLimitadosService.findLimitadoById(id);
      if (existing.foto_url) {
        const prevPath = path.join(__dirname, '..', existing.foto_url);
        if (fs.existsSync(prevPath)) fs.unlinkSync(prevPath);
      }
      foto_url = `/uploads-platos/${req.file.filename}`;
    }
    const keywords = req.body.palabras_clave
      ? req.body.palabras_clave
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean)
      : [];
    const precio = parseFloat(req.body.precio);
    if (isNaN(precio)) {
      return res.status(400).json({ error: "Precio inválido" });
    }
    const actualizado = await platosLimitadosService.updateLimitado(id, {
      nombre: req.body.nombre,
      descripcion: req.body.descripcion,
      foto_url,
      comensales: parseInt(req.body.comensales, 10),
      tiempo_preparacion: req.body.tiempo_preparacion,
      palabras_clave: keywords,
      categoria_id: parseInt(req.body.categoria_id, 10),
      fecha_expiracion: req.body.fecha_expiracion,
      precio: req.body.precio
    });
    res.json(actualizado);
  } catch (err) {
    next(err);
  }
}

async function deletePlatoLimitado(req, res, next) {
  try {
    const id = parseInt(req.params.id, 10);
    await platosLimitadosService.deleteLimitado(id);
    res.status(204).end();
  } catch (err) {
    next(err);
  }
}

module.exports = {
  getCategories,
  addCategory,
  updateCategory,
  deleteCategory,
  listUsers,
  updateUser,
  deleteUser,
  listPlatos,
  createPlato,
  updatePlato,
  deletePlato,
  listPlatosLimitados,
  createPlatoLimitado,
  updatePlatoLimitado,
  deletePlatoLimitado
};
