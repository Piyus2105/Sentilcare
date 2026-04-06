const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST || 'smtp.gmail.com',
  port: parseInt(process.env.SMTP_PORT) || 587,
  secure: false,
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
});

async function sendEmail(to, subject, text) {
  if (!process.env.SMTP_USER) {
    console.log('[Email] Skipped (no credentials):', to, subject);
    return;
  }
  return transporter.sendMail({
    from: `"SentinelCare Alerts" <${process.env.SMTP_USER}>`,
    to,
    subject,
    text,
  });
}

module.exports = { sendEmail };
