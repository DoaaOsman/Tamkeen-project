const db = require("../config/db");
const SkillModel = require("./skill.model");

const OpportunityModel = {
  async create({ companyId, title, description, requiredSkills = [], requiredCount }) {
    const [result] = await db.query(
      `INSERT INTO opportunities (companyId, title, description, requiredCount, status)
       VALUES (?, ?, ?, ?, 'open')`,
      [companyId, title, description, requiredCount]
    );
    const opportunityId = result.insertId;
    const skills = await SkillModel.findOrCreateMany(requiredSkills);
    for (const skill of skills) {
      await db.query(
        "INSERT INTO opportunity_skills (opportunity_id, skill_id) VALUES (?, ?)",
        [opportunityId, skill.id]
      );
    }
    return opportunityId;
  },
  async findAll({ status = "open" } = {}) {
    const [rows] = await db.query(
      `SELECT o.*, c.companyName AS company_name,
              COALESCE(
                (SELECT JSON_ARRAYAGG(s.name)
                 FROM opportunity_skills os JOIN skills s ON s.id = os.skill_id
                 WHERE os.opportunity_id = o.id),
                JSON_ARRAY()
              ) AS required_skills
       FROM opportunities o
       JOIN companies c ON c.id = o.companyId
       WHERE o.status = ?
       ORDER BY o.createdAt DESC`, [status]
    );
    return rows.map((r) => ({
      ...r,
      required_skills: typeof r.required_skills === "string" ? JSON.parse(r.required_skills) : r.required_skills,
    }));
  },
  async findById(id) {
    const [rows] = await db.query("SELECT * FROM opportunities WHERE id = ?", [id]);
    if (!rows[0]) return null;
    const [skillRows] = await db.query(
      `SELECT s.name FROM opportunity_skills os JOIN skills s ON s.id = os.skill_id
       WHERE os.opportunity_id = ?`, [id]
    );
    return { ...rows[0], required_skills: skillRows.map((r) => r.name) };
  },
  async findByIdWithCompany(id) {
    const opp = await this.findById(id);
    if (!opp) return null;
    const [rows] = await db.query(
      "SELECT companyName, userId FROM companies WHERE id = ?", [opp.companyId]
    );
    return { ...opp, company_name: rows[0]?.companyName, company_user_id: rows[0]?.userId };
  },
  async approvedCount(opportunityId) {
    const [rows] = await db.query(
      "SELECT COUNT(*) AS c FROM applications WHERE opportunityId = ? AND status = 'approved'", [opportunityId]
    );
    return rows[0].c;
  },
  async update(id, { title, description, requiredSkills = [], requiredCount }) {
    const conn = await db.getConnection();
    try {
      await conn.beginTransaction();
      await conn.query(
        "UPDATE opportunities SET title = ?, description = ?, requiredCount = ? WHERE id = ?",
        [title, description, requiredCount, id]
      );
      await conn.query("DELETE FROM opportunity_skills WHERE opportunity_id = ?", [id]);
      const skills = await SkillModel.findOrCreateMany(requiredSkills);
      for (const s of skills) {
        await conn.query("INSERT INTO opportunity_skills (opportunity_id, skill_id) VALUES (?, ?)", [id, s.id]);
      }
      // إعادة تقييم الحالة حسب العدد الجديد
      const [cnt] = await conn.query(
        "SELECT COUNT(*) AS c FROM applications WHERE opportunityId = ? AND status = 'approved'", [id]
      );
      await conn.query("UPDATE opportunities SET status = ? WHERE id = ?",
        [cnt[0].c >= requiredCount ? "closed" : "open", id]);
      await conn.commit();
    } catch (e) { await conn.rollback(); throw e; } finally { conn.release(); }
  },
  async remove(id) {
    await db.query("DELETE FROM opportunities WHERE id = ?", [id]);
  },
  // قبول/رفض داخل معاملة مع قفل صف الفرصة
  async decideApplication(applicationId, opportunityId, status) {
    const conn = await db.getConnection();
    try {
      await conn.beginTransaction();
      const [opps] = await conn.query("SELECT * FROM opportunities WHERE id = ? FOR UPDATE", [opportunityId]);
      if (!opps[0]) { await conn.rollback(); return { error: "not_found" }; }
      if (status === "approved" && opps[0].status === "closed") { await conn.rollback(); return { error: "closed" }; }
      await conn.query("UPDATE applications SET status = ? WHERE id = ?", [status, applicationId]);
      let nowClosed = false;
      if (status === "approved") {
        const [cnt] = await conn.query(
          "SELECT COUNT(*) AS c FROM applications WHERE opportunityId = ? AND status = 'approved'", [opportunityId]
        );
        if (cnt[0].c >= opps[0].requiredCount) {
          await conn.query("UPDATE opportunities SET status = 'closed' WHERE id = ?", [opportunityId]);
          nowClosed = true;
        }
      }
      await conn.commit();
      return { ok: true, nowClosed };
    } catch (e) { await conn.rollback(); throw e; } finally { conn.release(); }
  },
  async findByCompany(companyId) {
    const [rows] = await db.query(
      `SELECT o.*,
         (SELECT COUNT(*) FROM applications a WHERE a.opportunityId = o.id) AS applicantsCount,
         (SELECT COUNT(*) FROM applications a WHERE a.opportunityId = o.id AND a.status = 'approved') AS approvedCount
       FROM opportunities o WHERE o.companyId = ? ORDER BY o.createdAt DESC`, [companyId]
    );
    for (const r of rows) {
      const [sk] = await db.query(
        `SELECT s.name FROM opportunity_skills os JOIN skills s ON s.id = os.skill_id WHERE os.opportunity_id = ?`, [r.id]
      );
      r.required_skills = sk.map((x) => x.name);
    }
    return rows;
  },
  async closeIfFull(opportunityId) {
    await db.query(
      `UPDATE opportunities o SET o.status = 'closed'
       WHERE o.id = ?
         AND (SELECT COUNT(*) FROM applications a
              WHERE a.opportunityId = o.id AND a.status = 'approved') >= o.requiredCount`,
      [opportunityId]
    );
  },
};
module.exports = OpportunityModel;
