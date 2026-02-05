const TipoMarcacao = require('../models/TipoMarcacao');

exports.listarTiposMarcacao = async (req, res) => {
  try {
    const tipos = await TipoMarcacao.findAll({
      attributes: [
        ['id_tipo_marcacao', 'id_tipo_marcacao'],
        ['designacao', 'nome']
      ],
      order: [['id_tipo_marcacao', 'ASC']]
    });
    res.json(tipos);

  } catch (error) {
    console.error(error);
    res.status(500).json({
      message: 'Erro ao listar tipos de marcação.'
    });
  }
};
