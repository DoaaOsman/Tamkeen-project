const db = require("../config/db");

const SkillModel = {
  async findOrCreateMany(names = []) {
    const clean = [...new Set(names.map((n) => n.trim()).filter(Boolean))];
    if (clean.length === 0) return [];
    const results = [];
    for (const name of clean) {
      const [existing] = await db.query("SELECT id, name FROM skills WHERE name = ?", [name]);
      if (existing[0]) results.push(existing[0]);
      else {
        const [inserted] = await db.query("INSERT INTO skills (name) VALUES (?)", [name]);
        results.push({ id: inserted.insertId, name });
      }
    }
    return results;
  },
  async getIdsByNames(names = []) {
    if (names.length === 0) return [];
    const [rows] = await db.query("SELECT id FROM skills WHERE name IN (?)", [names]);
    return rows.map((r) => r.id);
  },
  async findByName(name) {
    const [rows] = await db.query("SELECT id, name FROM skills WHERE name = ?", [name]);
    return rows[0];
  },
  async all() {
    const [rows] = await db.query("SELECT id, name FROM skills ORDER BY name");
    return rows;
  },
};
module.exports = SkillModel;
