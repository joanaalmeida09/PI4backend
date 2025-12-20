const Generos = require('../models/Genero');

exports.listarGeneros = async (req, res) => {
  try {
    const generos = await Generos.findAll({
      order: [['id_generos', 'ASC']]
    });
    res.json({ generos });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Erro ao listar géneros.' });
  }
};
