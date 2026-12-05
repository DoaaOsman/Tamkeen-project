const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const crypto = require("crypto");
require("dotenv").config();
const UserModel = require("../models/user.model");
const StudentProfileModel = require("../models/studentProfile.model");
const CompanyModel = require("../models/company.model");
const { isValidEmail, passwordError } = require("../utils/validators");
const { sendPasswordResetEmail } = require("../utils/mailer");

const sha256 = (s) => crypto.createHash("sha256").update(s).digest("hex");

async function register(req, res) {
  try {
    let { name, email, password, role, companyName, website } = req.body;
    name = typeof name === "string" ? name.trim() : "";
    email = typeof email === "string" ? email.trim().toLowerCase() : "";
    if (!name || !email || !password || !role) {
      return res.status(400).json({ message: "كل الحقول مطلوبة" });
    }
    if (!["student", "company"].includes(role)) {
      return res.status(400).json({ message: "نوع الحساب غير صحيح" });
    }
    if (role === "company" && !(companyName && companyName.trim())) {
      return res.status(400).json({ message: "اسم الشركة مطلوب" });
    }
    if (!isValidEmail(email)) return res.status(400).json({ message: "البريد الإلكتروني غير صالح" });
    const pwErr = passwordError(password);
    if (pwErr) return res.status(400).json({ message: pwErr });

    const existing = await UserModel.findByEmail(email);
    if (existing) return res.status(409).json({ message: "البريد الإلكتروني مستخدم بالفعل" });

    const passwordHash = await bcrypt.hash(password, 10);
    const userId = await UserModel.create({ name, email, passwordHash, role });

    if (role === "student") await StudentProfileModel.create(userId, 1, null);
    else await CompanyModel.create(userId, { companyName: companyName.trim(), website });

    return res.status(201).json({ message: "تم إنشاء الحساب بنجاح", userId });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "خطأ في الخادم" });
  }
}

async function login(req, res) {
  try {
    const email = typeof req.body.email === "string" ? req.body.email.trim().toLowerCase() : "";
    const { password } = req.body;
    if (!email || !password) return res.status(400).json({ message: "أدخل البريد وكلمة المرور" });
    const user = await UserModel.findByEmail(email);
    if (!user || !(await bcrypt.compare(password, user.password))) {
      return res.status(401).json({ message: "بيانات الدخول غير صحيحة" });
    }
    if (!user.isActive) {
      const contacts = [];
      if (process.env.ADMIN_CONTACT_PHONE) contacts.push(`هاتف/واتساب: ${process.env.ADMIN_CONTACT_PHONE}`);
      if (process.env.ADMIN_CONTACT_EMAIL) contacts.push(`البريد: ${process.env.ADMIN_CONTACT_EMAIL}`);
      return res.status(403).json({ message: contacts.length ? `تم تعطيل حسابك. للاستفسار تواصل مع الإدارة (${contacts.join(" · ")})` : "تم تعطيل حسابك من قِبل الإدارة." });
    }

    const token = jwt.sign({ id: user.id, role: user.role }, process.env.JWT_SECRET, {
      expiresIn: process.env.JWT_EXPIRES_IN || "7d",
    });
    return res.json({ token, user: { id: user.id, name: user.name, role: user.role } });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "خطأ في الخادم" });
  }
}

async function forgotPassword(req, res) {
  const generic = { message: "إذا كان البريد مسجلًا لدينا، فقد أرسلنا إليه رابط استعادة كلمة المرور." };
  try {
    const email = typeof req.body.email === "string" ? req.body.email.trim().toLowerCase() : "";
    if (!isValidEmail(email)) return res.status(400).json({ message: "البريد الإلكتروني غير صالح" });
    const user = await UserModel.findByEmail(email);
    if (user && user.isActive) {
      const token = crypto.randomBytes(32).toString("hex");
      await UserModel.setResetToken(user.id, sha256(token));
      const base = process.env.FRONTEND_URL || "http://localhost:5173";
      try { await sendPasswordResetEmail(user.email, user.name, `${base}/reset-password/${token}`); }
      catch (e) { console.error("فشل إرسال البريد:", e.message); }
    }
    return res.json(generic);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "خطأ في الخادم" });
  }
}

async function resetPassword(req, res) {
  try {
    const { token, password } = req.body;
    if (!token || typeof token !== "string") return res.status(400).json({ message: "الرابط غير صالح" });
    const pwErr = passwordError(password);
    if (pwErr) return res.status(400).json({ message: pwErr });
    const user = await UserModel.findByValidResetToken(sha256(token));
    if (!user) return res.status(400).json({ message: "الرابط غير صالح أو انتهت صلاحيته" });
    const hash = await bcrypt.hash(password, 10);
    await UserModel.updatePasswordAndClearToken(user.id, hash);
    return res.json({ message: "تم تغيير كلمة المرور بنجاح" });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "خطأ في الخادم" });
  }
}

module.exports = { register, login, forgotPassword, resetPassword };
