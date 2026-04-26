// src/models/user.model.js
const pool = require("../config/db");

async function findUserByEmail(email) {
  const [rows] = await pool.query("SELECT * FROM users WHERE email = ?", [
    email,
  ]);
  return rows[0];
}

async function findUserById(id) {
  const [rows] = await pool.query("SELECT * FROM users WHERE id = ?", [id]);
  return rows[0];
}

async function createUser({ name, email, passwordHash, role }) {
  const [result] = await pool.query(
    "INSERT INTO users (name, email, password_hash, role, created_at) VALUES (?, ?, ?, ?, NOW())",
    [name, email, passwordHash, role]
  );
  return { id: result.insertId, name, email, role };
}

async function promoteToAdmin(id) {
  await pool.query("UPDATE users SET role = ? WHERE id = ?", ["ADMIN", id]);
}

async function updatePassword(id, passwordHash) {
  await pool.query("UPDATE users SET password_hash = ? WHERE id = ?", [passwordHash, id]);
}

async function updateName(id, name) {
  await pool.query("UPDATE users SET name = ? WHERE id = ?", [name, id]);
}

async function findAllUsers() {
  const [rows] = await pool.query("SELECT id, name, email, role, created_at FROM users");
  return rows;
}

async function deleteUser(id) {
  await pool.query("DELETE FROM users WHERE id = ?", [id]);
}

module.exports = {
  findUserByEmail,
  findUserById,
  findAllUsers,
  createUser,
  promoteToAdmin,
  updatePassword,
  updateName,
  deleteUser,
};
