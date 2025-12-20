const TipoDocumentos = require('../models/TipoDocumentos');

exports.listarTiposDocumentos = async (req, res) => {
  try {
    const tipos = await TipoDocumentos.findAll({
      order: [['id_tipo_documentos', 'ASC']]
    });
    res.json({ tipos });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Erro ao listar tipos de documentos.' });
  }
};
