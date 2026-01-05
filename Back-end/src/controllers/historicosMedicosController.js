const HistoricoMedico = require("../models/HistoricosMedicos");

exports.obterHistoricoMedico = async (req, res) => {
  try {
    const { id_perfis } = req.params;

    const historico = await HistoricoMedico.findOne({
      where: { id_perfis },
      order: [['id_historicos_medicos', 'DESC']]
    });

    return res.json(historico);

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Erro ao obter histórico médico." });
  }
};

exports.criarOuAtualizarHistoricoMedico = async (req, res) => {
  try {
    const { id_perfis } = req.params;
    const dados = req.body;

    const historicoExistente = await HistoricoMedico.findOne({
      where: { id_perfis }
    });

    if (historicoExistente) {
      await historicoExistente.update(dados);
      return res.json({ message: "Histórico médico atualizado com sucesso." });
    }

    await HistoricoMedico.create({
      ...dados,
      id_perfis,
      data: new Date()
    });

    res.status(201).json({ message: "Histórico médico criado com sucesso." });

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Erro ao guardar histórico médico." });
  }
};
