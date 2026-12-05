const db = require("../config/db");
const SkillModel = require("./skill.model");

const StudentProfileModel = {
  async create(userId, academicYear = 1, bio = null) {
    const [result] = await db.query(
      "INSERT INTO studentprofiles (userId, academicYear, bio) VALUES (?, ?, ?)",
      [userId, academicYear, bio]
    );
    return result.insertId;
  },
  async findByUserId(userId) {
    const [rows] = await db.query("SELECT * FROM studentprofiles WHERE userId = ?", [userId]);
    return rows[0];
  },
  async findById(id) {
    const [rows] = await db.query("SELECT * FROM studentprofiles WHERE id = ?", [id]);
    return rows[0];
  },
  async updateProfile(studentProfileId, { academicYear, major, bio }) {
    await db.query(
      "UPDATE studentprofiles SET academicYear = ?, major = ?, bio = ? WHERE id = ?",
      [academicYear, major ?? null, bio ?? null, studentProfileId]
    );
  },
  async getSkills(studentProfileId) {
    const [rows] = await db.query(
      `SELECT s.name FROM student_skills ss
       JOIN skills s ON s.id = ss.skill_id
       WHERE ss.student_id = ?`, [studentProfileId]
    );
    return rows.map((r) => r.name);
  },
  async setSkills(studentProfileId, skillNames = []) {
    const skills = await SkillModel.findOrCreateMany(skillNames);
    await db.query("DELETE FROM student_skills WHERE student_id = ?", [studentProfileId]);
    for (const skill of skills) {
      await db.query(
        "INSERT INTO student_skills (student_id, skill_id) VALUES (?, ?)",
        [studentProfileId, skill.id]
      );
    }
  },
};
module.exports = StudentProfileModel;
