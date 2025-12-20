const nodemailer = require("nodemailer");
require("dotenv").config();

// Transporter Mail.ru
const transporter = nodemailer.createTransport({
    host: "smtp.mail.ru",
    port: 465,
    secure: true,
    auth: {
        user: process.env.MAILRU_USER,
        pass: process.env.MAILRU_PASS
    }
});

/**
 * Rota para testar envio de email via Postman
 * POST /email/send
 */
const sendEmail = async (req, res) => {
    const { to, subject, body } = req.body;

    if (!to || !subject || !body) {
        return res.status(400).json({
            message: "Campos obrigatórios: to, subject, body"
        });
    }

    try {
        await transporter.sendMail({
            from: `"Clínica Dentária" <${process.env.MAILRU_USER}>`,
            to,
            subject,
            html: body
        });

        return res.status(200).json({
            message: "Email enviado com sucesso"
        });
    } catch (error) {
        console.error("Erro ao enviar email:", error);
        return res.status(500).json({
            message: "Erro ao enviar email"
        });
    }
};

/**
 * Função reutilizável (para usar noutros controllers)
 */
const sendMail = async ({ to, subject, body }) => {
    return transporter.sendMail({
        from: `"Clínica Dentária - Clinimolelos" <${process.env.MAILRU_USER}>`,
        to,
        subject,
        html: body
    });
};

module.exports = {
    sendEmail,
    sendMail
};
