const nodemailer = require("nodemailer");
require("dotenv").config();

// يرجع true إذا أُرسل البريد فعليًا، وإلا يطبع الرابط في Terminal ويرجع false
async function sendPasswordResetEmail(to, name, resetUrl) {
  const { SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS, MAIL_FROM } = process.env;
  if (!SMTP_HOST || !SMTP_USER || !SMTP_PASS) {
    console.log(`\n[استعادة كلمة المرور] لم يُضبط SMTP. الرابط للمستخدم ${to}:\n${resetUrl}\n`);
    return false;
  }
  const transporter = nodemailer.createTransport({
    host: SMTP_HOST, port: Number(SMTP_PORT) || 587,
    secure: Number(SMTP_PORT) === 465, auth: { user: SMTP_USER, pass: SMTP_PASS },
  });
  await transporter.sendMail({
    from: MAIL_FROM || SMTP_USER, to,
    subject: "استعادة كلمة المرور - تمكين",
    html: `<div dir="rtl" style="font-family:Tahoma,Arial,sans-serif">
      <p>مرحبًا ${name || ""}،</p>
      <p>وصلنا طلب لإعادة تعيين كلمة المرور. اضغط الزر التالي (الرابط صالح لمدة ساعة):</p>
      <p><a href="${resetUrl}" style="background:#0f766e;color:#fff;padding:10px 20px;border-radius:8px;text-decoration:none">إعادة تعيين كلمة المرور</a></p>
      <p style="color:#666;font-size:13px">إذا لم تطلب ذلك فتجاهل هذه الرسالة.</p></div>`,
    text: `رابط استعادة كلمة المرور (صالح ساعة): ${resetUrl}`,
  });
  return true;
}
module.exports = { sendPasswordResetEmail };
