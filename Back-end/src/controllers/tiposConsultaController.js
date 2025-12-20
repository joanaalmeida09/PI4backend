const TipoConsultas = require("../models/TipoConsultas");

exports.listarTiposConsulta = async (req, res) => {
  try {
    const tipos = await TipoConsultas.findAll({
      order: [['id_tipo_consultas', 'ASC']]
    });

    return res.json(tipos);
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      message: 'Erro ao listar tipos de consulta.'
    });
  }
};