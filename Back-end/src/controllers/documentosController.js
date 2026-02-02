const Consultas = require('../models/Consultas');
const Documentos = require('../models/Documentos');
const Notificacoes = require('../models/Notificacoes');
const Perfis = require('../models/Perfis');
const Utilizadores = require('../models/Utilizadores');
const Medicos = require('../models/Medicos');
const TipoConsultas = require('../models/TipoConsultas');
const TipoDocumentos = require('../models/TipoDocumentos');
const cloudinary = require('cloudinary').v2;
const { uploadFile } = require('../services/cloudinaryService');

// config cloudinary
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET
});

/**
 * EMITIR DECLARAÇÃO / ATESTADO
 * Documento criado no contexto de UMA consulta
 */
exports.criarDeclaracao = async (req, res) => {
  try {
    const { id_consultas } = req.params;
    const { id_tipo_documentos, observacoes } = req.body;

    // 1️⃣ verificar consulta
    const consulta = await Consultas.findByPk(id_consultas);
    if (!consulta) {
      return res.status(404).json({ message: 'Consulta não encontrada.' });
    }

    // 2️⃣ validar ficheiro
    if (!req.file) {
      return res.status(400).json({ message: 'Ficheiro é obrigatório.' });
    }

    // 3️⃣ upload para cloudinary
    const fileName = `declaracao-${id_consultas}-${Date.now()}`;
    const fileUrl = await uploadFile(req.file.buffer, fileName, 'documentos');

    // 4️⃣ criar documento na BD
    const documento = await Documentos.create({
      titulo: `Declaração - Consulta ${id_consultas}`,
      id_tipo_documentos,
      url: fileUrl,
      id_consultas
    });

    // 5️⃣ descobrir paciente
    const perfilPaciente = await Perfis.findByPk(consulta.id_perfis);
    const utilizadorPaciente = perfilPaciente
      ? await Utilizadores.findByPk(perfilPaciente.id_utilizadores)
      : null;

    // 6️⃣ notificação
    await Notificacoes.create({
      descricao: 'Foi disponibilizado um novo documento associado à sua consulta.',
      designacao: 'Submissão de um documento',
      id_perfis: consulta.id_perfis,
      id_utilizadores: utilizadorPaciente?.id_utilizadores || null,
      id_tipo_notificacoes: 3
    });

    return res.status(201).json({
      message: 'Documento emitido com sucesso.',
      documento
    });

  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'Erro ao emitir documento.' });
  }
};

/**
 * ATUALIZAR DOCUMENTO
 */
exports.atualizarDocumento = async (req, res) => {
  try {
    const { id_documentos } = req.params;
    const { observacoes } = req.body;

    const documento = await Documentos.findByPk(id_documentos);
    if (!documento) {
      return res.status(404).json({ message: 'Documento não encontrado.' });
    }

    // se vier novo ficheiro, substitui no cloudinary
    if (req.file) {
      const fileName = `documento-update-${id_documentos}-${Date.now()}`;
      const fileUrl = await uploadFile(req.file.buffer, fileName, 'documentos');
      documento.url = fileUrl;
    }

    documento.observacoes = observacoes || documento.observacoes;
    await documento.save();

    return res.json({
      message: 'Documento atualizado com sucesso.',
      documento
    });

  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'Erro ao atualizar documento.' });
  }
};

/**
 * LISTAR DOCUMENTOS DE UMA CONSULTA
 */
exports.listarDocumentosPorConsulta = async (req, res) => {
  try {
    const { id_consultas } = req.params;

    const documentos = await Documentos.findAll({
      where: { id_consultas },
      order: [['id_documentos', 'DESC']]
    });

    return res.json({ documentos });

  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'Erro ao listar documentos.' });
  }
};

/**
 * LISTAR DOCUMENTOS DE UM PACIENTE (TODAS AS CONSULTAS)
 */
exports.listarDocumentosPorPaciente = async (req, res) => {
  try {
    const { id_perfis } = req.params;

    const documentos = await Documentos.findAll({
      include: [
        {
          model: Consultas,
          where: { id_perfis },
          attributes: ['data_consulta', 'horario_inicio', 'horario_fim', 'id_medicos', 'id_tipo_consultas'],
          include: [
            {
              model: Medicos,
              attributes: ['nome_med']
            },
            {
              model: TipoConsultas,
              attributes: ['designacao']
            }
          ]
        },
        {
          model: TipoDocumentos,
          attributes: ['designacao'],
          required: false
        }
      ],
      order: [[Consultas, 'data_consulta', 'DESC']]
    });

    return res.json({ documentos });

  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'Erro ao listar documentos do paciente.' });
  }
};

/**
 * APAGAR DOCUMENTO
 */
exports.apagarDocumento = async (req, res) => {
  try {
    const { id_documentos } = req.params;
    console.log("A tentar apagar documento ID:", id_documentos);

    const documento = await Documentos.findByPk(id_documentos);
    if (!documento) {
      console.log("Documento não encontrado na BD.");
      return res.status(404).json({ message: 'Documento não encontrado.' });
    }

    // Se tiver cloud_id, apaga do cloudinary
    if (documento.cloud_id) {
      try {
        await cloudinary.uploader.destroy(documento.cloud_id);
      } catch (cErr) {
        console.error("Erro ao apagar no Cloudinary:", cErr);
      }
    }

    await documento.destroy();
    console.log("Documento apagado com sucesso.");

    return res.json({ message: 'Documento removido com sucesso.' });

  } catch (error) {
    console.error("Erro ao apagar documento:", error);
    return res.status(500).json({ message: 'Erro ao remover documento.' });
  }
};

/**
 * DOWNLOAD DE DOCUMENTO
 * GET /consultas/download-documento/:id_documentos
 */
exports.downloadDocumento = async (req, res) => {
  try {
    const { id_documentos } = req.params;
    const documento = await Documentos.findByPk(id_documentos);

    if (!documento) {
      return res.status(404).json({ message: "Documento não encontrado." });
    }

    const axios = require('axios');
    const response = await axios.get(documento.url, { responseType: 'stream' });
    
    const filename = documento.nome_ficheiro || `${documento.titulo}.pdf` || 'documento.pdf';
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
    res.setHeader('Content-Type', response.headers['content-type'] || 'application/pdf');
    
    response.data.pipe(res);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Erro ao descarregar documento." });
  }
};
