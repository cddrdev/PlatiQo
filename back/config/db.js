require('dotenv').config()
const { Pool } = require('pg')
const path = require('path')
const fs = require('fs')

const uploadsDir = path.join(__dirname, '..', 'uploads')
if (!fs.existsSync(uploadsDir)) fs.mkdirSync(uploadsDir)

const connectionString = process.env.DATABASE_URL.trim()
const pool = new Pool({ connectionString })

module.exports = {
  query: (text, params) => pool.query(text, params)
}
