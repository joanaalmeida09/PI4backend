const nodemailer = require("nodemailer");
require("dotenv").config();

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

// verificar SMTP
transporter.verify((error, success) => {
  if (error) {
    console.error("SMTP VERIFY ERROR:", error.message);
  } else {
    console.log("SMTP READY TO SEND EMAILS");
  }
});

// 🔹 ROTA POSTMAN
const sendEmail = async (req, res) => {
  const { to, subject, body } = req.body;

  if (!to || !subject || !body) {
    return res.status(400).json({
      message: "Campos obrigatórios: to, subject, body"
    });
  }

  try {
    await transporter.sendMail({
      from: `"Clinimolelos" <${process.env.MAILRU_USER}>`,
      to,
      subject,
      html: body
    });

    return res.status(200).json({
      message: "Email enviado com sucesso"
    });
  } catch (error) {
    console.error("Erro ao enviar email:", error.message);
    return res.status(500).json({
      message: "Erro ao enviar email",
      error: error.message
    });
  }
};

// 🔹 USO INTERNO (controllers)
const sendMail = async ({ to, subject, body }) => {
  return transporter.sendMail({
    from: `"Clinimolelos" <${process.env.MAILRU_USER}>`,
    to,
    subject,
    html: body
  });
};

module.exports = {
  sendEmail,
  sendMail
};
