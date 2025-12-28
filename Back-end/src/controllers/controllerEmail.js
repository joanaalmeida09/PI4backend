const nodemailer = require("nodemailer");

// criar transporter com Mailtrap
const transporter = nodemailer.createTransport({
  host: process.env.MAIL_HOST,
  port: Number(process.env.MAIL_PORT),
  secure: process.env.MAIL_PORT == 465, // true para 465, false para outras (como 2525 ou 587)
  auth: {
    user: process.env.MAIL_USER,
    pass: process.env.MAIL_PASS
  },
  tls: {
    rejectUnauthorized: false // Ajuda a evitar erros de conexão em servidores cloud como o Render
  }
});

// função reutilizável para enviar emails (usada nos controllers)
const sendMail = async ({ to, subject, body }) => {
  console.log(`[Email] A enviar para: ${to}...`);
  return transporter.sendMail({
    from: process.env.MAIL_FROM,
    to,
    subject,
    html: body
  });
};

// rota de teste opcional (Postman)
const sendEmail = async (req, res) => {
  const { to, subject, body } = req.body;

  if (!to || !subject || !body) {
    return res.status(400).json({
      message: "Campos obrigatórios: to, subject, body"
    });
  }

  try {
    await sendMail({ to, subject, body });

    return res.status(200).json({
      message: "Email enviado com sucesso (Mailtrap)"
    });
  } catch (error) {
    console.error("Erro ao enviar email:", error.message);
    return res.status(500).json({
      message: "Erro ao enviar email",
      error: error.message
    });
  }
};

module.exports = {
  sendMail,
  sendEmail
};
