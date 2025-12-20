const HistoricoDentario = require("../models/HistoricosDentario");

exports.obterHistoricoDentario = async (req, res) => {
  try {
    const { id_perfis } = req.params;

    const historico = await HistoricoDentario.findOne({
      where: { id_perfis }
    });

    // se não existir, devolvemos null (frontend trata)
    return res.json(historico);

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Erro ao obter histórico dentário." });
  }
};

exports.criarOuAtualizarHistoricoDentario = async (req, res) => {
  try {
    const { id_perfis } = req.params;
    const dados = req.body;

    const historicoExistente = await HistoricoDentario.findOne({
      where: { id_perfis }
    });

    if (historicoExistente) {
      await historicoExistente.update(dados);
      return res.json({ message: "Histórico dentário atualizado com sucesso." });
    }

    await HistoricoDentario.create({
      ...dados,
      id_perfis
    });

    res.status(201).json({ message: "Histórico dentário criado com sucesso." });

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Erro ao guardar histórico dentário." });
  }
};
