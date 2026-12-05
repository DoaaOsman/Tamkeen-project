const db = require("../config/db");
const SkillModel = require("./skill.model");

const GuidanceModel = {
  async getRequiredSkillsForLevel(academicYear, major) {
    const [rows] = await db.query(
      `SELECT DISTINCT s.name FROM level_requirements lr
       JOIN skills s ON s.id = lr.skill_id
       WHERE lr.major = ? AND lr.academicYear <= ?`, [major, academicYear]
    );
    return rows.map((r) => r.name);
  },
  async setRequiredSkillsForLevel(academicYear, major, requiredSkillNames = []) {
    const skills = await SkillModel.findOrCreateMany(requiredSkillNames);
    await db.query("DELETE FROM level_requirements WHERE major = ? AND academicYear = ?", [major, academicYear]);
    for (const skill of skills) {
      await db.query(
        "INSERT INTO level_requirements (major, academicYear, skill_id) VALUES (?, ?, ?)",
        [major, academicYear, skill.id]
      );
    }
  },
  async getResourcesForSkill(skillName) {
    const skill = await SkillModel.findByName(skillName);
    if (!skill) return [];
    const [rows] = await db.query(
      "SELECT id, title, url, provider FROM learning_resources WHERE skill_id = ?", [skill.id]
    );
    return rows;
  },
  async addResource({ skillName, title, url, provider }) {
    const [skill] = await SkillModel.findOrCreateMany([skillName]);
    const [result] = await db.query(
      "INSERT INTO learning_resources (skill_id, title, url, provider) VALUES (?, ?, ?, ?)",
      [skill.id, title, url, provider || null]
    );
    return result.insertId;
  },
  async saveRecommendation(studentProfileId, academicYear, recommendedSkills, resources) {
    await db.query(
      `INSERT INTO guidancerecommendations (studentId, academicYear, recommendedSkills, resources)
       VALUES (?, ?, ?, ?)`,
      [studentProfileId, academicYear, JSON.stringify(recommendedSkills), JSON.stringify(resources)]
    );
  },
};
module.exports = GuidanceModel;
