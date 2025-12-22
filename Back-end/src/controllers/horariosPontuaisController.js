const HorariosPontuais = require("../models/horariosPontuais");
const Medicos = require("../models/Medicos");

/**
 * CRIAR HORÁRIO PONTUAL
 * POST /horarios-pontuais
 */
exports.criarHorarioPontual = async (req, res) => {
  try {
    const {
      data,
      horario_inicio,
      horario_fim,
      notas
    } = req.body;

    // 🔐 médico logado - buscar ID do médico usando o ID do utilizador
    const medico = await Medicos.findOne({
      where: { id_utilizadores: req.user.id_utilizadores }
    });

    if (!medico) {
      return res.status(403).json({
        message: "Apenas médicos podem criar horários pontuais."
      });
    }

    const id_medicos = medico.id_medicos;

    const horario = await HorariosPontuais.create({
      id_medicos,
      data,
      horario_inicio,
      horario_fim,
      notas
    });

    res.status(201).json({
      message: "Horário pontual criado com sucesso.",
      horario
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({
      message: "Erro ao criar horário pontual."
    });
  }
};

/**
 * LISTAR HORÁRIOS PONTUAIS POR MÉDICO
 * GET /horarios-pontuais/medico/:id_medicos
 */
exports.listarHorariosPontuais = async (req, res) => {
  try {
    const { id_medicos } = req.params;

    const horarios = await HorariosPontuais.findAll({
      where: { id_medicos },
      order: [["data", "ASC"], ["horario_inicio", "ASC"]]
    });

    res.json({ horarios });

  } catch (error) {
    console.error(error);
    res.status(500).json({
      message: "Erro ao listar horários pontuais."
    });
  }
};

/**
 * REMOVER HORÁRIO PONTUAL
 * DELETE /horarios-pontuais/:id_horarios_pontuais
 */
exports.removerHorarioPontual = async (req, res) => {
  try {
    const { id_horarios_pontuais } = req.params;

    const horario = await HorariosPontuais.findByPk(id_horarios_pontuais);

    if (!horario) {
      return res.status(404).json({
        message: "Horário pontual não encontrado."
      });
    }

    await horario.destroy();

    res.json({
      message: "Horário pontual removido com sucesso."
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({
      message: "Erro ao remover horário pontual."
    });
  }
};
