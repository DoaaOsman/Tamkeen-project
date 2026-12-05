const StudentProfileModel = require("../models/studentProfile.model");
const ApplicationModel = require("../models/application.model");
const UserModel = require("../models/user.model");
const GuidanceModel = require("../models/guidance.model");
const { getSkillGap } = require("../utils/matchAlgorithm");
const { isValidEmail } = require("../utils/validators");
const { isValidMajor } = require("../utils/majors");

// نسبة تغطية مهارات الطالب لمتطلبات مرحلته (0 إذا لا مهارات أو لا متطلبات)
async function buildMatchSummary(academicYear, major, skills) {
  const required = major ? await GuidanceModel.getRequiredSkillsForLevel(academicYear, major) : [];
  const gap = getSkillGap(skills, required);
  return { matchPercentage: gap.matchPercentage, totalRequired: gap.totalRequired, totalMatched: gap.totalMatched };
}

async function getProfile(req, res) {
  const profile = await StudentProfileModel.findByUserId(req.user.id);
  if (!profile) return res.status(404).json({ message: "الملف الشخصي غير موجود" });
  const user = await UserModel.findById(req.user.id);
  const skills = await StudentProfileModel.getSkills(profile.id);
  const summary = await buildMatchSummary(profile.academicYear, profile.major, skills);
  res.json({ name: user.name, email: user.email, academicYear: profile.academicYear, major: profile.major, bio: profile.bio, skills, ...summary });
}

async function updateProfile(req, res) {
  const { skills, academicYear, major, bio, name, email } = req.body;
  const profile = await StudentProfileModel.findByUserId(req.user.id);
  if (!profile) return res.status(404).json({ message: "الملف الشخصي غير موجود" });

  if (name !== undefined || email !== undefined) {
    const currentUser = await UserModel.findById(req.user.id);
    const newName = name !== undefined && name.trim() ? name.trim() : currentUser.name;
    const newEmail = email !== undefined && email.trim() ? email.trim() : currentUser.email;
    if (!isValidEmail(newEmail)) return res.status(400).json({ message: "البريد الإلكتروني غير صالح" });
    if (newEmail !== currentUser.email) {
      const existing = await UserModel.findByEmail(newEmail);
      if (existing) return res.status(409).json({ message: "البريد الإلكتروني مستخدم بالفعل" });
    }
    await UserModel.updateNameEmail(req.user.id, { name: newName, email: newEmail });
  }

  if (skills !== undefined && !Array.isArray(skills)) return res.status(400).json({ message: "صيغة المهارات غير صحيحة" });
  const year = Number(academicYear) >= 1 && Number(academicYear) <= 8 ? Number(academicYear) : profile.academicYear;
  if (major !== undefined && major !== null && major !== "" && !isValidMajor(major)) return res.status(400).json({ message: "التخصص غير صالح" });
  const newMajor = major === undefined ? profile.major : (major || null);
  await StudentProfileModel.updateProfile(profile.id, {
    academicYear: year, major: newMajor, bio: bio !== undefined ? bio : profile.bio,
  });
  if (skills) {
    const clean = [...new Set(skills.map((x) => String(x).trim()).filter(Boolean))].slice(0, 60);
    await StudentProfileModel.setSkills(profile.id, clean);
  }
  const updatedSkills = await StudentProfileModel.getSkills(profile.id);
  const summary = await buildMatchSummary(year, newMajor, updatedSkills);
  res.json({ message: "تم تحديث الملف الشخصي", skills: updatedSkills, academicYear: year, major: newMajor, ...summary });
}

async function myApplications(req, res) {
  const profile = await StudentProfileModel.findByUserId(req.user.id);
  if (!profile) return res.json([]);
  const applications = await ApplicationModel.findByStudent(profile.id);
  res.json(applications);
}

module.exports = { getProfile, updateProfile, myApplications };
