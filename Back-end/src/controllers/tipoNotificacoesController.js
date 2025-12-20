const TipoNotificacoes = require('../models/TipoNotificacoes');

exports.listarTiposNotificacoes = async (req, res) => {
  try {
    const tipos = await TipoNotificacoes.findAll({
      order: [['id_tipo_notificacoes', 'ASC']]
    });
    res.json({ tipos });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Erro ao listar tipos de notificações.' });
  }
};
