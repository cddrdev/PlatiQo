const db = require("../config/db");
const bcrypt = require("bcrypt");
const saltRounds = parseInt(process.env.BCRYPT_SALT_ROUNDS, 10);

async function createUser({ nombre, email, password, telefono, direccion }) {
  const hash = await bcrypt.hash(password, saltRounds);
  const r = await db.query(
    `INSERT INTO usuarios (nombre,email,password_hash,telefono,direccion)
     VALUES($1,$2,$3,$4,$5)
     RETURNING usuario_id AS id, nombre, email, telefono, direccion, puntos, es_admin, foto_perfil_url`,
    [nombre, email, hash, telefono, direccion]
  );
  return r.rows[0];
}

async function findUserByEmail(email) {
  const r = await db.query(
    `SELECT usuario_id AS id, nombre, email, password_hash, telefono, direccion, puntos, es_admin, es_waiter, foto_perfil_url
     FROM usuarios WHERE email=$1`,
    [email]
  );
  return r.rows[0];
}

async function findUserByPhone(telefono) {
  const r = await db.query(
    `SELECT usuario_id AS id, nombre, email, password_hash, telefono, direccion, puntos, es_admin, foto_perfil_url
     FROM usuarios WHERE telefono=$1`,
    [telefono]
  );
  return r.rows[0];
}

async function findUserById(id) {
  const r = await db.query(
    `SELECT usuario_id AS id, nombre, email, telefono, direccion, puntos, es_admin, foto_perfil_url
     FROM usuarios WHERE usuario_id=$1`,
    [id]
  );
  return r.rows[0];
}

async function updateUserProfile({ usuario_id, nombre, telefono, direccion }) {
  const r = await db.query(
    `UPDATE usuarios
     SET nombre=$1, telefono=$2, direccion=$3
     WHERE usuario_id=$4
     RETURNING usuario_id AS id, nombre, email, telefono, direccion, puntos, es_admin, foto_perfil_url`,
    [nombre, telefono, direccion, usuario_id]
  );
  return r.rows[0];
}

async function updateUserPhoto(usuario_id, foto_perfil_url) {
  const r = await db.query(
    `UPDATE usuarios
     SET foto_perfil_url=$1
     WHERE usuario_id=$2
     RETURNING usuario_id AS id, nombre, email, telefono, direccion, puntos, es_admin, foto_perfil_url`,
    [foto_perfil_url, usuario_id]
  );
  return r.rows[0];
}

async function findAllUsers() {
  const r = await db.query(
    `SELECT usuario_id AS id, nombre, email, telefono, direccion, puntos, es_admin, es_waiter
     FROM usuarios ORDER BY usuario_id`
  );
  return r.rows;
}

async function updateUserById(id, { nombre, email, telefono, direccion, puntos }) {
  const r = await db.query(
    `UPDATE usuarios
     SET nombre=$1, email=$2, telefono=$3, direccion=$4, puntos=$5
     WHERE usuario_id=$6
     RETURNING usuario_id AS id, nombre, email, telefono, direccion, puntos, es_admin, foto_perfil_url`,
    [nombre, email, telefono, direccion, puntos, id]
  );
  return r.rows[0];
}

async function deleteUserById(id) {
  await db.query(`DELETE FROM usuarios WHERE usuario_id=$1`, [id]);
}

module.exports = {
  createUser,
  findUserByEmail,
  findUserByPhone,
  findUserById,
  updateUserProfile,
  updateUserPhoto,
  findAllUsers,
  updateUserById,
  deleteUserById,
};
