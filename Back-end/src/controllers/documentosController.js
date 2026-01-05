const Consultas = require('../models/Consultas');
const Documentos = require('../models/Documentos');
const Notificacoes = require('../models/Notificacoes');
const Perfis = require('../models/Perfis');
const Utilizadores = require('../models/Utilizadores');
const cloudinary = require('cloudinary').v2;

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
    const uploadResult = await new Promise((resolve, reject) => {
      const uploadStream = cloudinary.uploader.upload_stream(
        {
          resource_type: 'raw',      // IMPORTANTE para PDFs
          folder: 'documentos',
          access_mode: 'public'
        },
        (error, result) => {
          if (error) reject(error);
          else resolve(result);
        }
      );

      uploadStream.end(req.file.buffer);
    });

    // 4️⃣ criar documento na BD
    const documento = await Documentos.create({
      titulo: `Declaração - Consulta ${id_consultas}`,
      id_tipo_documentos,
      url: uploadResult.secure_url,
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
      await cloudinary.uploader.destroy(documento.cloud_id);

      const uploadResult = await new Promise((resolve, reject) => {
        const uploadStream = cloudinary.uploader.upload_stream(
          {
            resource_type: 'raw',
            folder: 'documentos',
            access_mode: 'public'
          },
          (error, result) => {
            if (error) reject(error);
            else resolve(result);
          }
        );

        uploadStream.end(req.file.buffer);
      });

      documento.caminho_ficheiro = uploadResult.secure_url;
      documento.cloud_id = uploadResult.public_id;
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
      order: [['createdAt', 'DESC']]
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
      include: [{
        model: Consultas,
        where: { id_perfis },
        attributes: ['data_consulta']
      }],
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

    const documento = await Documentos.findByPk(id_documentos);
    if (!documento) {
      return res.status(404).json({ message: 'Documento não encontrado.' });
    }

    await cloudinary.uploader.destroy(documento.cloud_id);
    await documento.destroy();

    return res.json({ message: 'Documento removido com sucesso.' });

  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'Erro ao remover documento.' });
  }
};
