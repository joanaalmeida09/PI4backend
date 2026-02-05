// controllers/tipoMarcacaoController.js
const TipoMarcacao = require('../models/TipoMarcacao');

exports.listarTiposMarcacao = async (req, res) => {
  try {
    const tipos = await TipoMarcacao.findAll({
      attributes: [
        'id_tipo_marcacao',
        'designacao'
      ],
      order: [['id_tipo_marcacao', 'ASC']]
    });

    res.status(200).json(tipos);
  } catch (error) {
    console.error("Erro ao listar tipos de marcação:", error);
    res.status(500).json({
      message: 'Erro ao listar tipos de marcação.'
    });
  }
};
