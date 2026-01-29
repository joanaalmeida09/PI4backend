const PlanosTratamento = require("../models/PlanosTratamento");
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
 * CRIAR PLANO DE TRATAMENTO
 * POST /planos-tratamento/:id_perfis
 */
exports.criarPlano = async (req, res) => {
  try {
    const { id_perfis } = req.params;
    const { nome_plano, observacoes, data_fim } = req.body;

    // Usar diretamente o ID do utilizador logado (Gestor ou Médico)
    const id_utilizadores = req.user.id_utilizadores;
    
    const dados = { id_perfis, nome_plano, observacoes, data_fim };

    // Se houver ficheiro, faz upload ao Cloudinary
    if (req.file) {
      if (!process.env.CLOUDINARY_CLOUD_NAME || !process.env.CLOUDINARY_API_KEY || !process.env.CLOUDINARY_API_SECRET) {
        console.error("Configuração do Cloudinary em falta.");
        return res.status(500).json({ 
          message: "Erro de configuração do servidor (Cloudinary)." 
        });
      }

      try {
        const fileUrl = await uploadFile(
          req.file.buffer,
          `plano-tratamento-${id_perfis}-${Date.now()}`,
          "planos-tratamento"
        );
        dados.ficheiro_url = fileUrl;
        dados.nome_ficheiro = req.file.originalname;
      } catch (uploadError) {
        console.error("Erro ao fazer upload:", uploadError);
        return res.status(500).json({ 
          message: "Erro ao fazer upload do ficheiro: " + uploadError.message 
        });
      }
    }

    const plano = await PlanosTratamento.create({
      ...dados,
      id_utilizadores,
      data_criacao: new Date()
    });

    // Buscar nome do paciente
    const perfil = await Perfis.findByPk(id_perfis);
    const nomePaciente = perfil ? perfil.nome : 'Paciente';

    // Enviar notificação para todos os gestores
    await notificarGestores(
      `{MEDICO} submeteu um documento (Plano de Tratamento) para o paciente ${nomePaciente}`,
      "Submissão de Documento",
      3, // ID do tipo de notificação para submissão de documento
      req
    );

    res.status(201).json({
      message: "Plano de tratamento criado com sucesso.",
      plano
    });

  } catch (error) {
    console.error("Erro ao criar plano de tratamento:", error);
    res.status(500).json({ 
      message: "Erro ao criar plano de tratamento.", 
      error: error.message,
      stack: error.stack 
    });
  }
};

/**
 * LISTAR PLANOS DO PACIENTE
 * GET /planos-tratamento/paciente/:id_perfis
 */
exports.listarPlanosPaciente = async (req, res) => {
  try {
    const { id_perfis } = req.params;

    const planos = await PlanosTratamento.findAll({
      where: { id_perfis },
      order: [["data_criacao", "DESC"]]
    });

    res.json({ planos });

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Erro ao listar planos de tratamento." });
  }
};

/**
 * LISTAR PLANOS DO MÉDICO LOGADO
 * GET /planos-tratamento/medico
 */
exports.listarPlanosMedico = async (req, res) => {
  try {
    // Listar planos criados pelo utilizador logado
    const planos = await PlanosTratamento.findAll({
      where: { id_utilizadores: req.user.id_utilizadores },
      order: [["data_criacao", "DESC"]]
    });

    res.json({ planos });

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Erro ao listar planos de tratamento." });
  }
};

/**
 * OBTER PLANO ESPECÍFICO
 * GET /planos-tratamento/:id_planos_tratamento
 */
exports.obterPlano = async (req, res) => {
  try {
    const { id_planos_tratamento } = req.params;

    const plano = await PlanosTratamento.findByPk(id_planos_tratamento);

    if (!plano) {
      return res.status(404).json({ message: "Plano não encontrado." });
    }

    res.json({ plano });

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Erro ao obter plano de tratamento." });
  }
};

/**
 * ATUALIZAR PLANO
 * PUT /planos-tratamento/:id_planos_tratamento
 */
exports.atualizarPlano = async (req, res) => {
  try {
    const { id_planos_tratamento } = req.params;
    const { nome_plano, observacoes, data_fim } = req.body;

    const plano = await PlanosTratamento.findByPk(id_planos_tratamento);

    if (!plano) {
      return res.status(404).json({ message: "Plano não encontrado." });
    }

    // Verificar se o utilizador logado é o dono do plano
    if (plano.id_utilizadores !== req.user.id_utilizadores) {
      return res.status(403).json({ message: "Sem permissão para editar este plano." });
    }

    const dados = { nome_plano, observacoes, data_fim };

    // Se houver novo ficheiro, faz upload ao Cloudinary
    if (req.file) {
      try {
        const fileUrl = await uploadFile(
          req.file.buffer,
          `plano-tratamento-${plano.id_perfis}-${Date.now()}`,
          "planos-tratamento"
        );
        dados.ficheiro_url = fileUrl;
        dados.nome_ficheiro = req.file.originalname;
      } catch (uploadError) {
        console.error("Erro ao fazer upload:", uploadError);
        return res.status(500).json({ 
          message: "Erro ao fazer upload do ficheiro." 
        });
      }
    }

    await plano.update(dados);

    // Buscar nome do paciente
    const perfil = await Perfis.findByPk(plano.id_perfis);
    const nomePaciente = perfil ? perfil.nome : 'Paciente';

    // Enviar notificação para todos os gestores
    await notificarGestores(
      `{MEDICO} atualizou um documento (Plano de Tratamento) do paciente ${nomePaciente}`,
      "Atualização de Documento",
      4, // ID do tipo de notificação para atualização de documento
      req
    );

    res.json({
      message: "Plano de tratamento atualizado com sucesso.",
      plano
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Erro ao atualizar plano de tratamento." });
  }
};

/**
 * ELIMINAR PLANO
 * DELETE /planos-tratamento/:id_planos_tratamento
 */
exports.eliminarPlano = async (req, res) => {
  try {
    const { id_planos_tratamento } = req.params;

    const plano = await PlanosTratamento.findByPk(id_planos_tratamento);

    if (!plano) {
      return res.status(404).json({ message: "Plano não encontrado." });
    }

    // Verificar se o utilizador logado é o dono do plano
    if (plano.id_utilizadores !== req.user.id_utilizadores) {
      return res.status(403).json({ message: "Sem permissão para eliminar este plano." });
    }

    await plano.destroy();

    res.json({ message: "Plano de tratamento eliminado com sucesso." });

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Erro ao eliminar plano de tratamento." });
  }
};
