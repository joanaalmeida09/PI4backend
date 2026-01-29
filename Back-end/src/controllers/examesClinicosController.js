const ExamesClinico = require("../models/ExamesClinico");
const Medicos = require("../models/Medicos");
const Perfis = require("../models/Perfis");
const Utilizadores = require("../models/Utilizadores");
const Notificacoes = require("../models/Notificacoes");
const { uploadFile } = require("../services/cloudinaryService");

// ================= HELPER: ENVIAR NOTIFICAÇÃO PARA GESTORES =================
async function notificarGestores(descricao, designacao, id_tipo_notificacoes, req) {
  try {
    console.log('🔔 Iniciando notificação...');
    
    // Buscar todos os gestores (id_tipo_utilizadores = 2)
    const gestores = await Utilizadores.findAll({
      where: { id_tipo_utilizadores: 2 },
      attributes: ['id_utilizadores']
    });
    
    console.log(`📋 Encontrados ${gestores.length} gestores`);

    // Buscar nome do médico que fez a ação
    let medicoNome = "Médico";
    if (req.user && req.user.id_utilizadores) {
      const medico = await Medicos.findOne({
        where: { id_utilizadores: req.user.id_utilizadores },
        attributes: ['nome_med']
      });
      if (medico && medico.nome_med) {
        medicoNome = `Dr. ${medico.nome_med}`;
      }
    }

    // Substituir placeholder do nome do médico na descrição
    const descricaoFinal = descricao.replace("{MEDICO}", medicoNome);
    console.log('📝 Descrição final:', descricaoFinal);

    // Criar notificação para cada gestor
    const notificacoesPromises = gestores.map(gestor => 
      Notificacoes.create({
        descricao: descricaoFinal,
        designacao,
        id_utilizadores: gestor.id_utilizadores,
        id_tipo_notificacoes,
        lida: false
      })
    );

    await Promise.all(notificacoesPromises);
    console.log(`✓ Notificação enviada para ${gestores.length} gestores`);
  } catch (error) {
    console.error("❌ Erro ao enviar notificações:", error);
  }
}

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

    // Buscar nome do paciente
    const perfil = await Perfis.findByPk(id_perfis);
    const nomePaciente = perfil ? perfil.nome : 'Paciente';

    // Enviar notificação para todos os gestores
    await notificarGestores(
      `{MEDICO} submeteu um documento (Exame Clínico) para o paciente ${nomePaciente}`,
      "Submissão de Documento",
      3, // ID do tipo de notificação para submissão de documento
      req
    );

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
