const Medicos = require('../models/Medicos');

exports.listarMedicos = async (req, res) => {
  try {
    const medicos = await Medicos.findAll({
      order: [['nome_med', 'ASC']]
    });

    res.json(medicos);
  } catch (error) {
    console.error(error);
    res.status(500).json({
      message: 'Erro ao listar médicos.'
    });
  }
};


