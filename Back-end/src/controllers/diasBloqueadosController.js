const DiasBloqueados = require("../models/diasBloqueados");
const Medicos = require("../models/Medicos");

// BLOQUEAR DIA (médico logado)
exports.bloquearDia = async (req, res) => {
  try {
    const { data, motivo } = req.body;

    // Buscar ID do médico usando o ID do utilizador
    const medico = await Medicos.findOne({
      where: { id_utilizadores: req.user.id_utilizadores }
    });

    if (!medico) {
      return res.status(403).json({
        message: "Apenas médicos podem bloquear dias."
      });
    }

    const id_medicos = medico.id_medicos;

    const jaBloqueado = await DiasBloqueados.findOne({
      where: { id_medicos, data }
    });

    if (jaBloqueado) {
      return res.status(400).json({
        message: "Este dia já está bloqueado para este médico."
      });
    }

    const bloqueio = await DiasBloqueados.create({
      id_medicos,
      data,
      motivo
    });

    res.status(201).json({
      message: "Dia bloqueado com sucesso.",
      bloqueio
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Erro ao bloquear dia." });
  }
};

// LISTAR DIAS BLOQUEADOS (médico logado)
exports.listarDiasBloqueadosMedico = async (req, res) => {
  try {
    // Buscar ID do médico usando o ID do utilizador
    const medico = await Medicos.findOne({
      where: { id_utilizadores: req.user.id_utilizadores }
    });

    if (!medico) {
      return res.status(403).json({
        message: "Apenas médicos podem listar dias bloqueados."
      });
    }

    const id_medicos = medico.id_medicos;

    const dias = await DiasBloqueados.findAll({
      where: { id_medicos },
      order: [["data", "ASC"]]
    });

    res.json({ dias });

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Erro ao listar dias bloqueados." });
  }
};

// DESBLOQUEAR DIA (médico ou administrador)
exports.removerBloqueio = async (req, res) => {
  try {
    const { id_dias_bloqueados } = req.params;

    // Alterei para permitir que administradores também removam bloqueios
    const utilizador = await Utilizadores.findByPk(req.user.id_utilizadores);
    
    if (!utilizador || (utilizador.id_tipo_utilizadores !== 2 && utilizador.id_tipo_utilizadores !== 3)) {
      return res.status(403).json({
        message: "Apenas médicos ou administradores podem remover bloqueios."
      });
    }

    // Buscar ID do médico usando o ID do utilizador
    let medico = await Medicos.findOne({
      where: { id_utilizadores: req.user.id_utilizadores }
    });

    // Alterei para criar automaticamente um perfil de médico se for um administrador
    if (!medico && utilizador.id_tipo_utilizadores === 3) {
      medico = await Medicos.create({
        id_utilizadores: req.user.id_utilizadores,
        nome_med: utilizador.nome || "Administrador",
        id_tipo_utilizadores: 3
      });
    }

    if (!medico) {
      return res.status(403).json({
        message: "Não foi possível encontrar ou criar um perfil de médico."
      });
    }

    const id_medicos = medico.id_medicos;

    const dia = await DiasBloqueados.findByPk(id_dias_bloqueados);

    if (!dia) {
      return res.status(404).json({ message: "Bloqueio não encontrado." });
    }

    // segurança: só o médico dono pode apagar
    if (dia.id_medicos !== id_medicos) {
      return res.status(403).json({ message: "Sem permissão." });
    }

    await dia.destroy();

    res.json({ message: "Dia desbloqueado com sucesso." });

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Erro ao desbloquear dia." });
  }
};
