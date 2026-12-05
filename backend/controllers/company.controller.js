const CompanyModel = require("../models/company.model");
const UserModel = require("../models/user.model");

async function getProfile(req, res) {
  const company = await CompanyModel.findByUserId(req.user.id);
  if (!company) return res.status(404).json({ message: "ملف الشركة غير موجود" });
  const user = await UserModel.findById(req.user.id);
  res.json({ companyName: company.companyName, description: company.description || "", website: company.website || "", email: user.email, contactName: user.name });
}
async function updateProfile(req, res) {
  const company = await CompanyModel.findByUserId(req.user.id);
  if (!company) return res.status(404).json({ message: "ملف الشركة غير موجود" });
  const companyName = (req.body.companyName || "").trim();
  const description = (req.body.description || "").trim();
  const website = (req.body.website || "").trim();
  if (!companyName) return res.status(400).json({ message: "اسم الشركة مطلوب" });
  if (companyName.length > 255) return res.status(400).json({ message: "اسم الشركة طويل جدًا" });
  if (website && !/^https?:\/\/\S+$/i.test(website)) return res.status(400).json({ message: "الموقع يجب أن يبدأ بـ http:// أو https://" });
  await CompanyModel.update(company.id, { companyName, description, website });
  res.json({ message: "تم حفظ بيانات الشركة" });
}
module.exports = { getProfile, updateProfile };
