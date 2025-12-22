const ExamesClinico = require("../models/ExamesClinico");
const Medicos = require("../models/Medicos");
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

    // Buscar ID do médico (opcional)
    let id_medicos = null;
    const medico = await Medicos.findOne({
      where: { id_utilizadores: req.user.id_utilizadores }
    });
    if (medico) {
      id_medicos = medico.id_medicos;
    }

    // Upload ao Cloudinary
    const fileUrl = await uploadFile(
      req.file.buffer,
      `exame-clinico-${id_perfis}-${Date.now()}`,
      "exames-clinicos"
    );

    const exame = await ExamesClinico.create({
      id_perfis,
      id_medicos,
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

    const exames = await ExamesClinico.findAll({
      where: { id_perfis },
      order: [["data_upload", "DESC"]]
    });

    res.json({ exames });

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Erro ao listar exames clínicos." });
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

    // Verificar permissão (médico que criou ou médico/gestor)
    const medico = await Medicos.findOne({
      where: { id_utilizadores: req.user.id_utilizadores }
    });

    if (exame.id_medicos && medico && exame.id_medicos !== medico.id_medicos) {
      // Se não é o médico que criou, verifica se é gestor
      if (req.user.id_tipo_utilizadores !== 2) {
        return res.status(403).json({ message: "Sem permissão." });
      }
    }

    await exame.destroy();

    res.json({ message: "Exame eliminado com sucesso." });

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Erro ao eliminar exame clínico." });
  }
};
