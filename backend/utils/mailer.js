const nodemailer = require("nodemailer");
require("dotenv").config();

// إرسال عبر Brevo (HTTPS). يعمل على Railway لأن بورتات SMTP محجوبة هناك.
async function sendViaBrevo(to, name, subject, html, text) {
  const { BREVO_API_KEY, MAIL_FROM, SMTP_USER } = process.env;
  const sender = MAIL_FROM || SMTP_USER;
  const res = await fetch("https://api.brevo.com/v3/smtp/email", {
    method: "POST",
    headers: { "api-key": BREVO_API_KEY, "content-type": "application/json", accept: "application/json" },
    body: JSON.stringify({
      sender: { name: "تمكين", email: sender },
      to: [{ email: to, name: name || undefined }],
      subject, htmlContent: html, textContent: text,
    }),
    signal: AbortSignal.timeout(15000),
  });
  if (!res.ok) throw new Error(`Brevo ${res.status}: ${await res.text()}`);
}

// إرسال عبر Gmail API (HTTPS). يرسل لأي مستخدم من بريد المنصة نفسه
function buildMime({ from, to, subject, html }) {
  const b64 = (str) => Buffer.from(str, "utf-8").toString("base64");
  return [
    `From: ${from}`, `To: ${to}`,
    `Subject: =?UTF-8?B?${b64(subject)}?=`,
    "MIME-Version: 1.0",
    'Content-Type: text/html; charset="UTF-8"',
    "Content-Transfer-Encoding: base64", "",
    b64(html).replace(/(.{76})/g, "$1\r\n"),
  ].join("\r\n");
}

async function sendViaGmail(to, name, subject, html) {
  const { GMAIL_CLIENT_ID, GMAIL_CLIENT_SECRET, GMAIL_REFRESH_TOKEN, MAIL_FROM } = process.env;
  const tokenRes = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "content-type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      client_id: GMAIL_CLIENT_ID, client_secret: GMAIL_CLIENT_SECRET,
      refresh_token: GMAIL_REFRESH_TOKEN, grant_type: "refresh_token",
    }),
    signal: AbortSignal.timeout(15000),
  });
  if (!tokenRes.ok) throw new Error(`Gmail token ${tokenRes.status}: ${await tokenRes.text()}`);
  const { access_token } = await tokenRes.json();
  const raw = Buffer.from(buildMime({ from: MAIL_FROM, to, subject, html }))
    .toString("base64").replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  const res = await fetch("https://gmail.googleapis.com/gmail/v1/users/me/messages/send", {
    method: "POST",
    headers: { Authorization: `Bearer ${access_token}`, "content-type": "application/json" },
    body: JSON.stringify({ raw }),
    signal: AbortSignal.timeout(15000),
  });
  if (!res.ok) throw new Error(`Gmail send ${res.status}: ${await res.text()}`);
}

// إرسال عبر Resend (HTTPS). بدون دومين مؤكد يرسل فقط لبريد صاحب الحساب
async function sendViaResend(to, name, subject, html, text) {
  const { RESEND_API_KEY, RESEND_FROM } = process.env;
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${RESEND_API_KEY}`, "content-type": "application/json" },
    body: JSON.stringify({ from: RESEND_FROM || "Tamkeen <onboarding@resend.dev>", to: [to], subject, html, text }),
    signal: AbortSignal.timeout(15000),
  });
  if (!res.ok) throw new Error(`Resend ${res.status}: ${await res.text()}`);
}

// إرسال عبر Mailjet (HTTPS)
async function sendViaMailjet(to, name, subject, html, text) {
  const { MAILJET_API_KEY, MAILJET_SECRET_KEY, MAIL_FROM, SMTP_USER } = process.env;
  const auth = Buffer.from(`${MAILJET_API_KEY}:${MAILJET_SECRET_KEY}`).toString("base64");
  const res = await fetch("https://api.mailjet.com/v3.1/send", {
    method: "POST",
    headers: { Authorization: `Basic ${auth}`, "content-type": "application/json" },
    body: JSON.stringify({ Messages: [{
      From: { Email: MAIL_FROM || SMTP_USER, Name: "تمكين" },
      To: [{ Email: to, Name: name || to }],
      Subject: subject, TextPart: text, HTMLPart: html,
    }] }),
    signal: AbortSignal.timeout(15000),
  });
  if (!res.ok) throw new Error(`Mailjet ${res.status}: ${await res.text()}`);
}

// يرجع true إذا أُرسل البريد فعليًا، وإلا يطبع الرابط في Terminal ويرجع false
async function sendPasswordResetEmail(to, name, resetUrl) {
  const { BREVO_API_KEY, SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS, MAIL_FROM } = process.env;
  const subject = "استعادة كلمة المرور - تمكين";
  const html = `<div dir="rtl" style="font-family:Tahoma,Arial,sans-serif">
      <p>مرحبًا ${name || ""}،</p>
      <p>وصلنا طلب لإعادة تعيين كلمة المرور. اضغط الزر التالي (الرابط صالح لمدة ساعة):</p>
      <p><a href="${resetUrl}" style="background:#0f766e;color:#fff;padding:10px 20px;border-radius:8px;text-decoration:none">إعادة تعيين كلمة المرور</a></p>
      <p style="color:#666;font-size:13px">إذا لم تطلب ذلك فتجاهل هذه الرسالة.</p></div>`;
  const text = `رابط استعادة كلمة المرور (صالح ساعة): ${resetUrl}`;

  if (process.env.GMAIL_REFRESH_TOKEN && process.env.GMAIL_CLIENT_ID && process.env.GMAIL_CLIENT_SECRET) {
    await sendViaGmail(to, name, subject, html);
    return true;
  }
  if (process.env.RESEND_API_KEY) {
    await sendViaResend(to, name, subject, html, text);
    return true;
  }
  if (process.env.MAILJET_API_KEY && process.env.MAILJET_SECRET_KEY) {
    await sendViaMailjet(to, name, subject, html, text);
    return true;
  }
  if (BREVO_API_KEY) {
    await sendViaBrevo(to, name, subject, html, text);
    return true;
  }

  if (!SMTP_HOST || !SMTP_USER || !SMTP_PASS) {
    console.log(`\n[استعادة كلمة المرور] لم يُضبط البريد. الرابط للمستخدم ${to}:\n${resetUrl}\n`);
    return false;
  }
  const transporter = nodemailer.createTransport({
    host: SMTP_HOST, port: Number(SMTP_PORT) || 587,
    secure: Number(SMTP_PORT) === 465, auth: { user: SMTP_USER, pass: SMTP_PASS },
    connectionTimeout: 10000, greetingTimeout: 10000, socketTimeout: 15000,
  });
  await transporter.sendMail({ from: MAIL_FROM || SMTP_USER, to, subject, html, text });
  return true;
}
module.exports = { sendPasswordResetEmail, buildMime };
