const SkillModel = require("../models/skill.model");
async function listSkills(req, res) {
  const skills = await SkillModel.all();
  res.json(skills.map((s) => s.name));
}
module.exports = { listSkills };
