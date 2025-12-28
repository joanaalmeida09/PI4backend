const bcrypt = require("bcrypt");
const crypto = require("crypto");
const { Op } = require("sequelize");

const Utilizadores = require("../models/Utilizadores");
const Perfis = require("../models/Perfis");
const Consentimentos = require("../models/Consentimentos");
const { sendMail } = require("./controllerEmail");

// ================= EMAIL (DESLIGADO) =================
const emailHTML = ({ email, password }) => `
<div style="background:#f6f6f6; padding:30px; font-family:Arial">
  <div style="max-width:520px; margin:auto; background:#fff; padding:20px; border-radius:8px">
    <h2>Bem-vindo à Clinimolelos</h2>
    <p>A sua conta foi criada com sucesso.</p>

    <div style="background:#f4f4f4; padding:15px; border-radius:6px">
      <p><b>Email:</b> ${email}</p>
      <p><b>Palavra-passe:</b> ${password}</p>
    </div>

    <p style="font-size:13px;color:#666">
      Altere a palavra-passe no primeiro login.
    </p>
  </div>
</div>
`;

// ================= CRIAR PACIENTE =================
exports.criarPaciente = async (req, res) => {
  try {
    const {
      email,
      nome,
      n_utente,
      data_nasc,
      contacto_tel,
      profissao,
      morada,
      cod_postal,
      nif,
      id_generos,
      id_estados_civis,
      id_subsistemas_saude
    } = req.body;

    // validações básicas
    if (!email || !nome) {
      return res.status(400).json({
        message: "Email e nome são obrigatórios."
      });
    }

    // verificar se já existe
    const existente = await Utilizadores.findOne({ where: { email } });
    if (existente) {
      return res.status(409).json({
        message: "Já existe um utilizador com este email."
      });
    }

    // gerar password temporária
    const passwordPlain = crypto.randomBytes(4).toString("hex");
    console.log(`DEBUG: Password gerada para ${email}: ${passwordPlain}`);
    const passwordHash = await bcrypt.hash(passwordPlain, 10);

    // criar utilizador
    const utilizador = await Utilizadores.create({
      email,
      palavra_passe: passwordHash,
      id_tipo_utilizadores: 1 // paciente
    });

    // criar perfil
    const perfil = await Perfis.create({
      id_utilizadores: utilizador.id_utilizadores,
      nome,
      n_utente,
      data_nasc,
      contacto_tel,
      profissao,
      morada,
      cod_postal,
      nif,
      id_generos,
      id_estados_civis,
      id_subsistemas_saude,
      ativo: true
    });

    // associar perfil ao utilizador
    await utilizador.update({
      id_perfis: perfil.id_perfis
    });

    // criar consentimento
    await Consentimentos.create({
      id_perfis: perfil.id_perfis,
      estado: "em_falta"
    });

    // 👉 RESPONDE LOGO AO CLIENTE
    res.status(201).json({
      message: "Paciente criado com sucesso. Credenciais enviadas por email."
    });

    // 👉 EMAIL EM BACKGROUND (não bloqueia)
    sendMail({
      to: email,
      subject: "Acesso à Clinimolelos",
      body: emailHTML({
        email,
        password: passwordPlain
      })
    }).catch(err => {
      console.error("Erro ao enviar email:", err.message);
    });

  } catch (error) {
    console.error("ERRO AO CRIAR PACIENTE:", error);

    return res.status(500).json({
      message: "Erro ao criar paciente.",
      error: error.message
    });
  }
};

// ================= ATUALIZAR NOTAS =================
exports.atualizarNotas = async (req, res) => {
  try {
    const { id_perfis } = req.params;
    const { notas } = req.body;

    const perfil = await Perfis.findByPk(id_perfis);
    if (!perfil) {
      return res.status(404).json({ message: "Perfil não encontrado." });
    }

    await perfil.update({ notas });

    res.json({
      message: "Notas atualizadas com sucesso.",
      notas
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Erro ao atualizar notas." });
  }
};

// ================= EDITAR PERFIL COMPLETO =================
exports.editarPerfilCompleto = async (req, res) => {
  try {
    const { id_perfis } = req.params;

    const perfil = await Perfis.findByPk(id_perfis);
    if (!perfil) {
      return res.status(404).json({ message: "Perfil não encontrado." });
    }

    await perfil.update({
      nome: req.body.nome ?? perfil.nome,
      data_nasc: req.body.data_nasc ?? perfil.data_nasc,
      contacto_tel: req.body.contacto_tel ?? perfil.contacto_tel,
      profissao: req.body.profissao ?? perfil.profissao,
      morada: req.body.morada ?? perfil.morada,
      cod_postal: req.body.cod_postal ?? perfil.cod_postal,
      nif: req.body.nif ?? perfil.nif,
      id_generos: req.body.id_generos ?? perfil.id_generos,
      id_estados_civis: req.body.id_estados_civis ?? perfil.id_estados_civis,
      id_subsistemas_saude: req.body.id_subsistemas_saude ?? perfil.id_subsistemas_saude,

      historico_dentario: req.body.historico_dentario ?? perfil.historico_dentario,
      historico_medico: req.body.historico_medico ?? perfil.historico_medico,
      habitos_vida: req.body.habitos_vida ?? perfil.habitos_vida,
      plano_tratamento: req.body.plano_tratamento ?? perfil.plano_tratamento,
      notas: req.body.notas ?? perfil.notas
    });

    res.json({
      message: "Perfil atualizado com sucesso.",
      perfil
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Erro ao atualizar perfil." });
  }
};

// ================= PESQUISAR PACIENTES =================
exports.pesquisarPacientes = async (req, res) => {
  try {
    const { query } = req.query;

    const wherePerfil = { ativo: true };

    if (query) {
      wherePerfil.nome = { [Op.iLike]: `%${query}%` };
    }

    const pacientes = await Perfis.findAll({
      attributes: ["id_perfis", "nome"],
      where: wherePerfil,
      include: [{
        model: Utilizadores,
        attributes: ["email"]
      }],
      limit: 10,
      order: [["nome", "ASC"]]
    });

    res.json(pacientes);

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Erro ao pesquisar pacientes." });
  }
};

// ================= LISTAR TODOS =================
exports.listarTodosPacientes = async (req, res) => {
  try {
    const pacientes = await Perfis.findAll({
      attributes: ["id_perfis", "nome"],
      order: [["nome", "ASC"]]
    });

    res.json({ pacientes });

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Erro ao listar pacientes." });
  }
};
