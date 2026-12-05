const StudentProfileModel = require("../models/studentProfile.model");
const GuidanceModel = require("../models/guidance.model");
const { getSkillGap } = require("../utils/matchAlgorithm");
const { isValidMajor } = require("../utils/majors");

async function getMyGap(req, res) {
  const profile = await StudentProfileModel.findByUserId(req.user.id);
  if (!profile) return res.status(404).json({ message: "الملف الشخصي غير موجود" });
  if (!profile.major) return res.status(400).json({ code: "NO_MAJOR", message: "اختر تخصصك من الملف الشخصي أولًا" });
  const requiredSkills = await GuidanceModel.getRequiredSkillsForLevel(profile.academicYear, profile.major);
  const studentSkills = await StudentProfileModel.getSkills(profile.id);
  const gap = getSkillGap(studentSkills, requiredSkills);
  const resources = {};
  for (const skill of gap.missingSkills) resources[skill] = await GuidanceModel.getResourcesForSkill(skill);
  await GuidanceModel.saveRecommendation(profile.id, profile.academicYear, gap.missingSkills, resources);
  res.json({ ...gap, resources });
}

async function setLevelRequirements(req, res) {
  const { level, major, requiredSkills } = req.body;
  if (!isValidMajor(major)) return res.status(400).json({ message: "التخصص غير صالح" });
  await GuidanceModel.setRequiredSkillsForLevel(level, major, requiredSkills);
  res.json({ message: "تم تحديث متطلبات المرحلة الدراسية" });
}

async function addResource(req, res) {
  const { skillName, title, url, provider } = req.body;
  const id = await GuidanceModel.addResource({ skillName, title, url, provider });
  res.status(201).json({ message: "تمت إضافة المصدر التعليمي", id });
}

async function getLevelSkills(req, res) {
  const year = Number(req.query.year) || 1;
  const major = String(req.query.major || "");
  if (!isValidMajor(major)) return res.status(400).json({ message: "التخصص غير صالح" });
  res.json(await GuidanceModel.getRequiredSkillsForLevel(year, major));
}

module.exports = { getLevelSkills, getMyGap, setLevelRequirements, addResource };
