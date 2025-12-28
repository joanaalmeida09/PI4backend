const nodemailer = require("nodemailer");
require("dotenv").config();

const transporter = nodemailer.createTransport({
  host: "smtp.mail.ru",
  port: 587,
  secure: false, 
  auth: {
    user: process.env.MAILRU_USER,
    pass: process.env.MAILRU_PASS
  },
  tls: {
    rejectUnauthorized: false
  },
  connectionTimeout: 15000,
  greetingTimeout: 15000,
  socketTimeout: 15000
});

transporter.verify((error, success) => {
  if (error) {
    console.error("SMTP VERIFY ERROR:", error.message);
  } else {
    console.log("SMTP READY (MAIL.RU 587)");
  }
});

const sendMail = async ({ to, subject, body }) => {
  return transporter.sendMail({
    from: `"Clinimolelos" <${process.env.MAILRU_USER}>`,
    to,
    subject,
    html: body
  });
};

module.exports = { sendMail };
