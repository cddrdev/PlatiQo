const { listCategories } = require('../services/categoryService')

async function getCategoriesPublic(req, res) {
  try {
    const cats = await listCategories()
    return res.json({ categories: cats })
  } catch (err) {
    console.error('Error al listar categorías públicas:', err)
    return res.status(500).json({ message: 'Error del servidor.' })
  }
}

module.exports = {
  getCategoriesPublic
}
