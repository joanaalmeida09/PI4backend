const HistoricoDentario = require("../models/HistoricosDentario");
const { uploadFile } = require("../services/cloudinaryService");

exports.obterHistoricoDentario = async (req, res) => {
  try {
    const { id_perfis } = req.params;

    const historico = await HistoricoDentario.findOne({
      where: { id_perfis },
      order: [['id_historicos_dentario', 'DESC']] // Garantir que trazemos o mais recente se houver duplicados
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

    // Se houver ficheiro, faz upload ao Cloudinary
    if (req.file) {
      try {
        const fileUrl = await uploadFile(
          req.file.buffer,
          `historico-dentario-${id_perfis}-${Date.now()}`,
          "historicos-dentarios"
        );
        dados.ficheiro_consentimento_url = fileUrl;
      } catch (uploadError) {
        console.error("Erro ao fazer upload:", uploadError);
        return res.status(500).json({ 
          message: "Erro ao fazer upload do ficheiro." 
        });
      }
    }

    const historicoExistente = await HistoricoDentario.findOne({
      where: { id_perfis }
    });

    if (historicoExistente) {
      await historicoExistente.update(dados);
      return res.json({ message: "Histórico dentário atualizado com sucesso." });
    }

    await HistoricoDentario.create({
      ...dados,
      id_perfis,
      data: new Date() // Adiciona a data atual se não for fornecida
    });

    res.status(201).json({ message: "Histórico dentário criado com sucesso." });

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Erro ao guardar histórico dentário." });
  }
};
