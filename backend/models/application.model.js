const db = require("../config/db");

const ApplicationModel = {
  async create({ studentId, opportunityId, matchScore = 0 }) {
    const [result] = await db.query(
      `INSERT INTO applications (studentId, opportunityId, matchScore, status)
       VALUES (?, ?, ?, 'pending')`, [studentId, opportunityId, matchScore]
    );
    return result.insertId;
  },
  async findApplicantsWithSkills(opportunityId) {
    const [rows] = await db.query(
      `SELECT a.id AS application_id, a.status, sp.id AS student_profile_id, u.name
       FROM applications a
       JOIN studentprofiles sp ON sp.id = a.studentId
       JOIN users u ON u.id = sp.userId
       WHERE a.opportunityId = ?`, [opportunityId]
    );
    const applicants = [];
    for (const r of rows) {
      const [skillRows] = await db.query(
        `SELECT s.name FROM student_skills ss JOIN skills s ON s.id = ss.skill_id
         WHERE ss.student_id = ?`, [r.student_profile_id]
      );
      applicants.push({
        applicationId: r.application_id, id: r.student_profile_id, name: r.name,
        status: r.status, skills: skillRows.map((s) => s.name),
      });
    }
    return applicants;
  },
  async findByStudent(studentProfileId) {
    const [rows] = await db.query(
      `SELECT a.*, o.title, o.companyId FROM applications a
       JOIN opportunities o ON o.id = a.opportunityId
       WHERE a.studentId = ? ORDER BY a.createdAt DESC`, [studentProfileId]
    );
    return rows;
  },
  async findByIdWithOwner(id) {
    const [rows] = await db.query(
      `SELECT a.*, o.companyId, o.title AS opportunityTitle, sp.userId AS studentUserId
       FROM applications a
       JOIN opportunities o ON o.id = a.opportunityId
       JOIN studentprofiles sp ON sp.id = a.studentId
       WHERE a.id = ?`, [id]
    );
    return rows[0];
  },
  async exists(studentId, opportunityId) {
    const [rows] = await db.query(
      "SELECT id FROM applications WHERE studentId = ? AND opportunityId = ?", [studentId, opportunityId]
    );
    return !!rows[0];
  },
  // تقديم داخل معاملة مع قفل قراءة على الفرصة
  async createIfOpen({ studentId, opportunityId, matchScore = 0 }) {
    const conn = await db.getConnection();
    try {
      await conn.beginTransaction();
      const [opps] = await conn.query("SELECT status FROM opportunities WHERE id = ? LOCK IN SHARE MODE", [opportunityId]);
      if (!opps[0] || opps[0].status !== "open") { await conn.rollback(); return { error: "closed" }; }
      const [r] = await conn.query(
        "INSERT INTO applications (studentId, opportunityId, matchScore, status) VALUES (?, ?, ?, 'pending')",
        [studentId, opportunityId, matchScore]
      );
      await conn.commit();
      return { id: r.insertId };
    } catch (e) { await conn.rollback(); throw e; } finally { conn.release(); }
  },
  async updateStatus(applicationId, status) {
    await db.query("UPDATE applications SET status = ? WHERE id = ?", [status, applicationId]);
  },
};
module.exports = ApplicationModel;
