const ExamesClinico = require("../models/ExamesClinico");
const Medicos = require("../models/Medicos");
const Utilizador = require("../models/Utilizadores");
const { uploadFile } = require("../services/cloudinaryService");

/**
 * UPLOAD DE EXAME CLÍNICO
 * POST /exames-clinicos/:id_perfis
 */
exports.uploadExame = async (req, res) => {
  try {
    const { id_perfis } = req.params;
    const { tipo_exame } = req.body;

    if (!req.file) {
      return res.status(400).json({
        message: "Ficheiro é obrigatório."
      });
    }

    // Upload ao Cloudinary
    const fileUrl = await uploadFile(
      req.file.buffer,
      `exame-clinico-${id_perfis}-${Date.now()}`,
      "exames-clinicos"
    );

    const exame = await ExamesClinico.create({
      id_perfis,
      id_utilizadores: req.user.id_utilizadores,
      tipo_exame: tipo_exame || "Exame",
      ficheiro_url: fileUrl,
      nome_ficheiro: req.file.originalname,
      data_upload: new Date()
    });

    res.status(201).json({
      message: "Exame clínico enviado com sucesso.",
      exame
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Erro ao fazer upload do exame clínico." });
  }
};

/**
 * LISTAR EXAMES DO PACIENTE
 * GET /exames-clinicos/:id_perfis
 */
exports.listarExamesPaciente = async (req, res) => {
  try {
    const { id_perfis } = req.params;
    
    console.log('Buscando exames para id_perfis:', id_perfis);

    const Utilizadores = require('../models/Utilizadores');
    const Medico = require('../models/Medicos');

    const exames = await ExamesClinico.findAll({
      where: { id_perfis },
      include: [
        {
          model: Utilizadores,
          attributes: ['id_utilizadores'],
          required: false,
          include: [
            {
              model: Medico,
              as: 'Medico',
              attributes: ['nome_med', 'id_medicos'],
              required: false
            }
          ]
        }
      ],
      order: [["data_upload", "DESC"]],
      raw: false
    });
    
    console.log('Exames encontrados:', exames.length);

    res.json({ exames });

  } catch (error) {
    console.error('Erro ao listar exames:', error);
    res.status(500).json({ 
      message: "Erro ao listar exames clínicos.",
      error: error.message 
    });
  }
};

/**
 * DOWNLOAD DE EXAME CLÍNICO
 * GET /exames-clinicos/download/:id_exames_clinicos
 */
exports.downloadExame = async (req, res) => {
  try {
    const { id_exames_clinicos } = req.params;
    const exame = await ExamesClinico.findByPk(id_exames_clinicos);

    if (!exame) {
      return res.status(404).json({ message: "Exame não encontrado." });
    }

    const axios = require('axios');
    const response = await axios.get(exame.ficheiro_url, { responseType: 'stream' });
    
    res.setHeader('Content-Disposition', `attachment; filename="${exame.nome_ficheiro}"`);
    res.setHeader('Content-Type', response.headers['content-type'] || 'application/pdf');
    
    response.data.pipe(res);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Erro ao descarregar exame." });
  }
};

/**
 * OBTER EXAME ESPECÍFICO
 * GET /exames-clinicos/exame/:id_exames_clinicos
 */
exports.obterExame = async (req, res) => {
  try {
    const { id_exames_clinicos } = req.params;

    const exame = await ExamesClinico.findByPk(id_exames_clinicos);

    if (!exame) {
      return res.status(404).json({ message: "Exame não encontrado." });
    }

    res.json({ exame });

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Erro ao obter exame clínico." });
  }
};

/**
 * ELIMINAR EXAME
 * DELETE /exames-clinicos/exame/:id_exames_clinicos
 */
exports.eliminarExame = async (req, res) => {
  try {
    const { id_exames_clinicos } = req.params;

    const exame = await ExamesClinico.findByPk(id_exames_clinicos);

    if (!exame) {
      return res.status(404).json({ message: "Exame não encontrado." });
    }

    // Verificar permissão (utilizador que criou ou gestor)
    if (exame.id_utilizadores && exame.id_utilizadores !== req.user.id_utilizadores) {
      // Se não é o utilizador que criou, verifica se é gestor (tipo 2)
      if (req.user.id_tipo_utilizadores !== 2) {
        return res.status(403).json({ message: "Sem permissão para eliminar este exame." });
      }
    }

    await exame.destroy();

    res.json({ message: "Exame eliminado com sucesso." });

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Erro ao eliminar exame clínico." });
  }
};
