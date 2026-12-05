const db = require("../config/db");

const CompanyModel = {
  async create(userId, { companyName, description = null, website = null }) {
    const [result] = await db.query(
      "INSERT INTO companies (userId, companyName, description, website) VALUES (?, ?, ?, ?)",
      [userId, companyName, description, website]
    );
    return result.insertId;
  },
  async findByUserId(userId) {
    const [rows] = await db.query("SELECT * FROM companies WHERE userId = ?", [userId]);
    return rows[0];
  },
  async update(id, { companyName, description, website }) {
    await db.query(
      "UPDATE companies SET companyName = ?, description = ?, website = ? WHERE id = ?",
      [companyName, description || null, website || null, id]
    );
  },
  async findById(id) {
    const [rows] = await db.query("SELECT * FROM companies WHERE id = ?", [id]);
    return rows[0];
  },
};
module.exports = CompanyModel;
