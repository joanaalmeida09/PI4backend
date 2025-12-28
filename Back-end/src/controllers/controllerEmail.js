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

// 🔹 ENDPOINT (/email/send)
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

// 🔹 USO INTERNO (criarPaciente)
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
