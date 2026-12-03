const db = require('../config/db')

async function createCategory({ nombre, descripcion }) {
  const result = await db.query(
    `INSERT INTO categorias (nombre, descripcion)
     VALUES ($1,$2)
     RETURNING categoria_id, nombre, descripcion`,
    [nombre, descripcion]
  )
  return result.rows[0]
}

async function listCategories() {
  const result = await db.query(
    `SELECT categoria_id, nombre, descripcion
     FROM categorias
     ORDER BY nombre`
  )
  return result.rows
}

async function updateCategory(id, { nombre, descripcion }) {
  const result = await db.query(
    `UPDATE categorias
     SET nombre = $1, descripcion = $2
     WHERE categoria_id = $3
     RETURNING categoria_id, nombre, descripcion`,
    [nombre, descripcion, id]
  )
  return result.rows[0]
}

async function deleteCategory(id) {
  await db.query(
    `DELETE FROM categorias
     WHERE categoria_id = $1`,
    [id]
  )
}

module.exports = {
  createCategory,
  listCategories,
  updateCategory,
  deleteCategory
}
