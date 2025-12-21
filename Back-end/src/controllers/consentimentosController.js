const Consentimentos = require("../models/Consentimentos");
const Perfis = require("../models/Perfis");

/**
 * LISTAR CONSENTIMENTOS (gestor)
 * GET /consentimentos
 */
exports.listarConsentimentos = async (req, res) => {
  try {
    const consentimentos = await Consentimentos.findAll({
      include: [{
        model: Perfis,
        attributes: ["id_perfis", "nome"]
      }],
      order: [["created_at", "DESC"]]
    });

    res.json(consentimentos);

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Erro ao listar consentimentos." });
  }
};


/**
 * CRIAR CONSENTIMENTO (automático ao criar paciente)
 */
exports.criarConsentimento = async (id_perfis) => {
  return Consentimentos.create({
    id_perfis,
    estado: "em_falta"
  });
};


/**
 * MARCAR COMO ASSINADO
 * PUT /consentimentos/:id_consentimentos/assinar
 */
exports.assinarConsentimento = async (req, res) => {
  try {
    const { id_consentimentos } = req.params;

    const consentimento = await Consentimentos.findByPk(id_consentimentos);
    if (!consentimento) {
      return res.status(404).json({ message: "Consentimento não encontrado." });
    }

    await consentimento.update({
      estado: "assinado",
      assinado_em: new Date()
    });

    res.json({ message: "Consentimento assinado com sucesso." });

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Erro ao assinar consentimento." });
  }
};


/**
 * UPLOAD DE FICHEIRO ASSINADO
 * PUT /consentimentos/:id_consentimentos/upload
 */
exports.uploadFicheiro = async (req, res) => {
  try {
    const { id_consentimentos } = req.params;
    const { ficheiro } = req.body; // path ou nome do ficheiro

    const consentimento = await Consentimentos.findByPk(id_consentimentos);
    if (!consentimento) {
      return res.status(404).json({ message: "Consentimento não encontrado." });
    }

    await consentimento.update({
      ficheiro_assinado: ficheiro,
      estado: "assinado",
      assinado_em: new Date()
    });

    res.json({ message: "Ficheiro carregado com sucesso." });

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Erro ao carregar ficheiro." });
  }
};
