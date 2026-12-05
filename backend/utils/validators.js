function isValidEmail(email) {
  if (typeof email !== "string") return false;
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim());
}
// يرجع رسالة الخطأ أو null إذا كانت كلمة المرور صالحة
function passwordError(password) {
  if (typeof password !== "string" || password.length < 8) return "كلمة المرور يجب ألا تقل عن 8 أحرف";
  if (!/[A-Z]/.test(password)) return "كلمة المرور يجب أن تحتوي على حرف كبير واحد على الأقل";
  if (!/[0-9]/.test(password)) return "كلمة المرور يجب أن تحتوي على رقم واحد على الأقل";
  return null;
}
module.exports = { isValidEmail, passwordError };
