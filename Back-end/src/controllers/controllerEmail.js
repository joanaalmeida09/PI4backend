const nodemailer = require("nodemailer");
require("dotenv").config();

// DEBUG CRÍTICO (vais ver isto nos logs do Render)
console.log("MAIL USER:", process.env.MAILRU_USER ? "OK" : "MISSING");
console.log("MAIL PASS:", process.env.MAILRU_PASS ? "OK" : "MISSING");

const transporter = nodemailer.createTransport({
  host: "smtp.mail.ru",
  port: 465,
  secure: true,
  auth: {
    user: process.env.MAILRU_USER,
    pass: process.env.MAILRU_PASS
  }
});

// 🔴 VERIFICAÇÃO SMTP (OBRIGATÓRIA)
transporter.verify((error, success) => {
  if (error) {
    console.error("SMTP VERIFY ERROR:", error.message);
  } else {
    console.log("SMTP READY TO SEND EMAILS");
  }
});

// Função reutilizável
const sendMail = async ({ to, subject, body }) => {
  return transporter.sendMail({
    from: `"Clinimolelos" <${process.env.MAILRU_USER}>`,
    to,
    subject,
    html: body
  });
};

module.exports = { sendMail };
