const bcrypt = require("bcrypt");
const crypto = require("crypto");

const Medicos = require("../models/Medicos");
const Utilizadores = require("../models/Utilizadores");
const { sendMail } = require("./controllerEmail");

// HTML email médico
const emailHTMLMedico = ({ email, password }) => `
<div style="background:#f6f6f6; padding:30px 0; font-family:Arial, sans-serif;">
  <div style="max-width:520px; margin:auto; background:#ffffff; border-radius:8px; padding:30px;">
    <h2>Bem-vindo à Clinimolelos</h2>

    <p>A sua conta de médico foi criada com sucesso.</p>

    <div style="background:#f4f4f4; padding:15px; border-radius:6px;">
      <p><b>Email:</b> ${email}</p>
      <p><b>Palavra-passe:</b> ${password}</p>
    </div>

    <p style="font-size:14px; color:#666;">
      ℹ️ No primeiro login deverá alterar a sua palavra-passe.
    </p>
  </div>
</div>
`;

exports.criarMedico = async (req, res) => {
  try {
    const {
      email,
      nome_med,
      n_omd,
      id_especialidades,
      alcunha
    } = req.body;

    if (!email || !nome_med || !id_especialidades) {
      return res.status(400).json({
        message: "Campos obrigatórios em falta."
      });
    }

    // verificar email duplicado
    const existente = await Utilizadores.findOne({ where: { email } });
    if (existente) {
      return res.status(409).json({
        message: "Já existe um utilizador com este email."
      });
    }

    // password automática
    const passwordPlain = crypto.randomBytes(4).toString("hex");
    console.log(`DEBUG: Password gerada para Médico (${email}): ${passwordPlain}`);
    const passwordHash = await bcrypt.hash(passwordPlain, 10);

    // criar utilizador (médico = 2)
    const utilizador = await Utilizadores.create({
      email,
      palavra_passe: passwordHash,
      id_tipo_utilizadores: 2
    });

    // criar médico
    const medico = await Medicos.create({
      id_utilizadores: utilizador.id_utilizadores,
      nome_med,
      n_omd,
      id_especialidades,
      alcunha,
      id_tipo_utilizadores: 2
    });

    // enviar email
    await sendMail({
      to: email,
      subject: "Acesso à Clinimolelos – Médico",
      body: emailHTMLMedico({
        email,
        password: passwordPlain
      })
    });

    return res.status(201).json({
      message: "Médico criado com sucesso e email enviado.",
      medico
    });

  } catch (error) {
    console.error(error);
    return res.status(500).json({
      message: "Erro ao criar médico."
    });
  }
};

exports.listarMedicos = async (req, res) => {
  try {
    const idsPermitidos = [2, 3, 4];
    const medicos = await Medicos.findAll({
      attributes: [
        'id_medicos',
        'nome_med'
      ],
      order: [['nome_med', 'ASC']]
    });

    const medicosVisiveis = medicos.filter(med => idsPermitidos.includes(med.id_medicos));
    return res.json(medicosVisiveis);

  } catch (error) {
    console.error(error);
    return res.status(500).json({
      message: "Erro ao listar médicos."
    });
  }
};
