const OpportunityModel = require("../models/opportunity.model");
const ApplicationModel = require("../models/application.model");
const StudentProfileModel = require("../models/studentProfile.model");
const CompanyModel = require("../models/company.model");
const NotificationModel = require("../models/notification.model");
const { rankApplicants, calculateSkillMatch } = require("../utils/matchAlgorithm");

function cleanSkills(list) {
  if (!Array.isArray(list)) return [];
  return [...new Set(list.map((s) => String(s).trim()).filter(Boolean))].slice(0, 30);
}
function validateOpportunity(body) {
  const title = typeof body.title === "string" ? body.title.trim() : "";
  const description = typeof body.description === "string" ? body.description.trim() : "";
  const requiredSkills = cleanSkills(body.requiredSkills);
  const requiredCount = Number(body.requiredCount);
  if (!title) return { error: "عنوان الفرصة مطلوب" };
  if (title.length > 255) return { error: "العنوان طويل جدًا" };
  if (requiredSkills.length === 0) return { error: "أضف مهارة مطلوبة واحدة على الأقل" };
  if (!Number.isInteger(requiredCount) || requiredCount < 1 || requiredCount > 1000) return { error: "عدد المقاعد يجب أن يكون رقمًا صحيحًا موجبًا" };
  return { value: { title, description, requiredSkills, requiredCount } };
}
// يحمّل الفرصة ويتأكد أن الشركة الحالية هي مالكتها
async function loadOwned(req, res, id) {
  const company = await CompanyModel.findByUserId(req.user.id);
  const opp = await OpportunityModel.findById(id);
  if (!opp) { res.status(404).json({ message: "الفرصة غير موجودة" }); return null; }
  if (!company || opp.companyId !== company.id) { res.status(403).json({ message: "هذه الفرصة لا تخص شركتك" }); return null; }
  return opp;
}

async function listOpportunities(req, res) {
  res.json(await OpportunityModel.findAll({ status: "open" }));
}

async function getOpportunity(req, res) {
  const opp = await OpportunityModel.findByIdWithCompany(req.params.id);
  if (!opp) return res.status(404).json({ message: "الفرصة غير موجودة" });
  const out = { ...opp };
  delete out.company_user_id;
  if (req.user.role === "student") {
    const profile = await StudentProfileModel.findByUserId(req.user.id);
    if (profile) {
      const skills = await StudentProfileModel.getSkills(profile.id);
      Object.assign(out, calculateSkillMatch(skills, opp.required_skills));
      out.hasApplied = await ApplicationModel.exists(profile.id, opp.id);
    }
  }
  res.json(out);
}

async function createOpportunity(req, res) {
  const v = validateOpportunity(req.body);
  if (v.error) return res.status(400).json({ message: v.error });
  const company = await CompanyModel.findByUserId(req.user.id);
  if (!company) return res.status(404).json({ message: "ملف الشركة غير موجود" });
  const id = await OpportunityModel.create({ companyId: company.id, ...v.value });
  res.status(201).json({ message: "تم نشر الفرصة بنجاح", id });
}

async function updateOpportunity(req, res) {
  const opp = await loadOwned(req, res, req.params.id);
  if (!opp) return;
  const v = validateOpportunity(req.body);
  if (v.error) return res.status(400).json({ message: v.error });
  const approved = await OpportunityModel.approvedCount(opp.id);
  if (v.value.requiredCount < approved) {
    return res.status(409).json({ message: `لا يمكن تقليل العدد عن ${approved} (عدد المقبولين حاليًا)` });
  }
  await OpportunityModel.update(opp.id, v.value);
  res.json({ message: "تم تعديل الفرصة" });
}

async function deleteOpportunity(req, res) {
  const opp = await loadOwned(req, res, req.params.id);
  if (!opp) return;
  const approved = await OpportunityModel.approvedCount(opp.id);
  if (approved > 0) return res.status(409).json({ message: "لا يمكن حذف فرصة لديها طلاب مقبولون" });
  await OpportunityModel.remove(opp.id);
  res.json({ message: "تم حذف الفرصة" });
}

async function myOpportunities(req, res) {
  const company = await CompanyModel.findByUserId(req.user.id);
  if (!company) return res.json([]);
  res.json(await OpportunityModel.findByCompany(company.id));
}

async function applyToOpportunity(req, res) {
  const opportunity = await OpportunityModel.findByIdWithCompany(req.params.id);
  if (!opportunity) return res.status(404).json({ message: "الفرصة غير موجودة" });
  if (opportunity.status !== "open") return res.status(409).json({ message: "هذه الفرصة أُغلقت أو لم تعد متاحة" });
  const profile = await StudentProfileModel.findByUserId(req.user.id);
  if (!profile) return res.status(404).json({ message: "الملف الشخصي غير موجود" });
  const studentSkills = await StudentProfileModel.getSkills(profile.id);
  const match = calculateSkillMatch(studentSkills, opportunity.required_skills);
  try {
    const r = await ApplicationModel.createIfOpen({ studentId: profile.id, opportunityId: opportunity.id, matchScore: match.matchPercentage });
    if (r.error) return res.status(409).json({ message: "هذه الفرصة أُغلقت أو لم تعد متاحة" });
    if (opportunity.company_user_id) {
      await NotificationModel.create(opportunity.company_user_id, `طلب تقديم جديد على فرصة «${opportunity.title}»`, `/company/opportunities/${opportunity.id}/applicants`);
    }
    res.status(201).json({ message: "تم التقديم بنجاح", applicationId: r.id, ...match });
  } catch (err) {
    if (err.code === "ER_DUP_ENTRY") return res.status(409).json({ message: "لقد تقدمت على هذه الفرصة من قبل" });
    throw err;
  }
}

async function listApplicantsRanked(req, res) {
  const opp = await loadOwned(req, res, req.params.id);
  if (!opp) return;
  const applicants = await ApplicationModel.findApplicantsWithSkills(opp.id);
  res.json({ opportunity: { id: opp.id, title: opp.title, status: opp.status, requiredCount: opp.requiredCount }, applicants: rankApplicants(applicants, opp.required_skills) });
}

async function decideApplication(req, res) {
  const { status } = req.body;
  if (!["approved", "rejected"].includes(status)) return res.status(400).json({ message: "حالة غير صحيحة" });
  const app = await ApplicationModel.findByIdWithOwner(req.params.applicationId);
  if (!app) return res.status(404).json({ message: "الطلب غير موجود" });
  const company = await CompanyModel.findByUserId(req.user.id);
  if (!company || app.companyId !== company.id) return res.status(403).json({ message: "هذا الطلب لا يخص شركتك" });
  if (app.status !== "pending") return res.status(409).json({ message: "تم البت في هذا الطلب مسبقًا" });
  const r = await OpportunityModel.decideApplication(app.id, app.opportunityId, status);
  if (r.error === "closed") return res.status(409).json({ message: "اكتمل عدد المقبولين وأُغلقت الفرصة" });
  if (r.error) return res.status(404).json({ message: "الفرصة غير موجودة" });
  const text = status === "approved"
    ? `تهانينا! تم قبولك في فرصة «${app.opportunityTitle}»`
    : `نأسف، لم يتم قبولك في فرصة «${app.opportunityTitle}»`;
  await NotificationModel.create(app.studentUserId, text, "/student/opportunities");
  res.json({ message: status === "approved" ? "تم قبول الطالب" : "تم رفض الطلب", nowClosed: r.nowClosed });
}

module.exports = { listOpportunities, getOpportunity, createOpportunity, updateOpportunity, deleteOpportunity, myOpportunities, applyToOpportunity, listApplicantsRanked, decideApplication };
