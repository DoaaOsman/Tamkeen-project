const db = require("../config/db");

const UserModel = {
  async create({ name, email, passwordHash, role }) {
    const [result] = await db.query(
      "INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)",
      [name, email, passwordHash, role]
    );
    return result.insertId;
  },
  async findByEmail(email) {
    const [rows] = await db.query("SELECT * FROM users WHERE email = ?", [email]);
    return rows[0];
  },
  async findById(id) {
    const [rows] = await db.query(
      "SELECT id, name, email, role, isActive, createdAt FROM users WHERE id = ?", [id]
    );
    return rows[0];
  },
  async updateNameEmail(id, { name, email }) {
    await db.query("UPDATE users SET name = ?, email = ? WHERE id = ?", [name, email, id]);
  },
  async findAll() {
    const [rows] = await db.query(
      `SELECT u.id, u.name, u.email, u.role, u.isActive, u.createdAt,
              sp.academicYear, sp.major, c.companyName
       FROM users u
       LEFT JOIN studentprofiles sp ON sp.userId = u.id
       LEFT JOIN companies c ON c.userId = u.id
       ORDER BY u.createdAt DESC`
    );
    return rows;
  },
  async setActive(id, isActive) {
    await db.query("UPDATE users SET isActive = ? WHERE id = ?", [isActive ? 1 : 0, id]);
  },
  async remove(id) {
    await db.query("DELETE FROM users WHERE id = ?", [id]);
  },
  async setResetToken(id, tokenHash) {
    await db.query(
      "UPDATE users SET resetTokenHash = ?, resetTokenExpires = DATE_ADD(NOW(), INTERVAL 1 HOUR) WHERE id = ?",
      [tokenHash, id]
    );
  },
  async findByValidResetToken(tokenHash) {
    const [rows] = await db.query(
      "SELECT id, email FROM users WHERE resetTokenHash = ? AND resetTokenExpires > NOW()", [tokenHash]
    );
    return rows[0];
  },
  async updatePasswordAndClearToken(id, passwordHash) {
    await db.query(
      "UPDATE users SET password = ?, resetTokenHash = NULL, resetTokenExpires = NULL WHERE id = ?",
      [passwordHash, id]
    );
  },
};
module.exports = UserModel;
