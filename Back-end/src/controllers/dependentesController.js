const Perfis = require('../models/Perfis');
const Parentesco = require('../models/Parentesco');

/**
 * LISTAR DEPENDENTES DE UM PERFIL
 * GET /dependentes/:id_perfil
 */
exports.listarDependentes = async (req, res) => {
  try {
    const { id_perfil } = req.params;

    const dependentes = await Perfis.findAll({
      where: {
        responsavel: { $ne: null }
      },
      include: [
        {
          model: Parentesco,
          attributes: ['designacao']
        }
      ]
    });

    res.json({ dependentes });

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Erro ao listar dependentes.' });
  }
};

/**
 * CRIAR DEPENDENTE
 * POST /dependentes/criar
 */
exports.criarDependente = async (req, res) => {
  try {
    const {
      nome,
      data_nasc,
      contacto_tel,
      responsavel,
      id_parentesco
    } = req.body;

    const dependente = await Perfis.create({
      nome,
      data_nasc,
      contacto_tel,
      responsavel,
      id_parentesco,
      ativo: true
    });

    res.status(201).json({
      message: 'Dependente criado com sucesso.',
      dependente
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Erro ao criar dependente.' });
  }
};

/**
 * EDITAR DEPENDENTE
 * PUT /dependentes/:id_perfis
 */
exports.editarDependente = async (req, res) => {
  try {
    const { id_perfis } = req.params;

    const dependente = await Perfis.findByPk(id_perfis);
    if (!dependente) {
      return res.status(404).json({ message: 'Dependente não encontrado.' });
    }

    await dependente.update(req.body);

    res.json({
      message: 'Dependente atualizado com sucesso.',
      dependente
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Erro ao atualizar dependente.' });
  }
};
