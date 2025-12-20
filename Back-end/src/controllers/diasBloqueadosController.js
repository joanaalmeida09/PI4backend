const DiasBloqueados = require("../models/diasBloqueados");

exports.bloquearDia = async (req, res) => {
  try {
    const { id_medicos, data, motivo } = req.body;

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

exports.listarDiasBloqueados = async (req, res) => {
  try {
    const { id_medicos } = req.params;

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

exports.desbloquearDia = async (req, res) => {
  try {
    const { id_dias_bloqueados } = req.params;

    const dia = await DiasBloqueados.findByPk(id_dias_bloqueados);

    if (!dia) {
      return res.status(404).json({ message: "Bloqueio não encontrado." });
    }

    await dia.destroy();

    res.json({ message: "Dia desbloqueado com sucesso." });

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Erro ao desbloquear dia." });
  }
};
