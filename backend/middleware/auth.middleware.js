const jwt = require("jsonwebtoken");
require("dotenv").config();
const db = require("../config/db");

async function requireAuth(req, res, next) {
  const header = req.headers.authorization;
  if (!header || !header.startsWith("Bearer ")) {
    return res.status(401).json({ message: "لا يوجد توكن مصادقة" });
  }
  const token = header.split(" ")[1];
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    // نقرأ الدور والحالة من القاعدة حتى يسري التعطيل/الحذف فورًا
    const [rows] = await db.query("SELECT id, role, isActive FROM users WHERE id = ?", [decoded.id]);
    if (!rows[0]) return res.status(401).json({ message: "الحساب غير موجود" });
    if (!rows[0].isActive) return res.status(401).json({ message: "تم تعطيل هذا الحساب" });
    req.user = { id: rows[0].id, role: rows[0].role };
    next();
  } catch (err) {
    return res.status(401).json({ message: "توكن غير صالح أو منتهي" });
  }
}

function requireRole(...allowedRoles) {
  return (req, res, next) => {
    if (!req.user || !allowedRoles.includes(req.user.role)) {
      return res.status(403).json({ message: "غير مصرح لك بهذا الإجراء" });
    }
    next();
  };
}

module.exports = { requireAuth, requireRole };
