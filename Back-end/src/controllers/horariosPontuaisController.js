const HorariosPontuais = require("../models/horariosPontuais");

exports.abrirHorarioPontual = async (req, res) => {
  try {
    const {
      id_medicos,
      data,
      horario_inicio,
      horario_fim,
      notas
    } = req.body;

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
    res.status(500).json({ message: "Erro ao criar horário pontual." });
  }
};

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
    res.status(500).json({ message: "Erro ao listar horários pontuais." });
  }
};

exports.removerHorarioPontual = async (req, res) => {
  try {
    const { id_horarios_pontuais } = req.params;

    const horario = await HorariosPontuais.findByPk(id_horarios_pontuais);

    if (!horario) {
      return res.status(404).json({ message: "Horário não encontrado." });
    }

    await horario.destroy();

    res.json({ message: "Horário pontual removido." });

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Erro ao remover horário pontual." });
  }
};
