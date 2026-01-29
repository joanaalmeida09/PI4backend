const Consentimentos = require("../models/Consentimentos");
const Perfis = require("../models/Perfis");
const Utilizadores = require("../models/Utilizadores");
const Medicos = require("../models/Medicos");
const Notificacoes = require("../models/Notificacoes");
const { sendMail } = require("./controllerEmail");
const { uploadFile } = require("../services/cloudinaryService");

// ================= HELPER: ENVIAR NOTIFICAÇÃO PARA GESTORES =================
async function notificarGestores(descricao, designacao, id_tipo_notificacoes, req) {
  try {
    console.log('🔔 Iniciando notificação de consentimento...');
    
    // Buscar todos os gestores (id_tipo_utilizadores = 2)
    const gestores = await Utilizadores.findAll({
      where: { id_tipo_utilizadores: 2 },
      attributes: ['id_utilizadores']
    });
    
    console.log(`📋 Encontrados ${gestores.length} gestores`);

    // Buscar nome do médico que fez a ação
    let medicoNome = "Gestor";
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

// ================= HELPER: ENVIAR NOTIFICAÇÃO PARA PACIENTE =================
async function notificarPaciente(id_perfis, descricao, designacao, id_tipo_notificacoes) {
  try {
    console.log('🔔 Iniciando notificação para paciente...');
    console.log('📋 id_perfis:', id_perfis);
    
    // Buscar utilizador do paciente
    const perfil = await Perfis.findByPk(id_perfis, {
      attributes: ['id_perfis', 'id_utilizadores', 'nome']
    });
    
    console.log('👤 Perfil encontrado:', perfil ? perfil.toJSON() : null);
    
    if (!perfil || !perfil.id_utilizadores) {
      console.log('❌ Perfil ou utilizador não encontrado');
      return;
    }

    // Criar notificação para o paciente
    const notificacao = await Notificacoes.create({
      descricao,
      designacao,
      id_utilizadores: perfil.id_utilizadores,
      id_tipo_notificacoes,
      lida: false
    });

    console.log(`✓ Notificação criada para paciente (id_utilizadores: ${perfil.id_utilizadores})`);
    console.log('📧 Notificação:', notificacao.toJSON());
  } catch (error) {
    console.error("❌ Erro ao enviar notificação para paciente:", error);
    console.error("Stack:", error.stack);
  }
}

/**
 * LISTAR CONSENTIMENTOS (gestor)
 * GET /consentimentos
 */
exports.listarConsentimentos = async (req, res) => {
  try {
    const consentimentos = await Consentimentos.findAll({
      include: [{
        model: Perfis,
         as: 'perfil', 
          attributes: ['nome'],
          where: { ativo: true }
      }],
      order: [["created_at", "DESC"]]
    });

    res.set('Cache-Control', 'no-store');

    res.json(consentimentos);

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Erro ao listar consentimentos." });
  }
};


/**
 * CRIAR CONSENTIMENTO (automático ao criar paciente)
 * POST /consentimentos/:id_perfis
 */
exports.criarConsentimento = async (req, res) => {
  try {
    const { id_perfis } = req.params;

    // Verificar se o paciente existe
    const perfil = await Perfis.findByPk(id_perfis);
    if (!perfil) {
      return res.status(404).json({ message: "Paciente não encontrado." });
    }

    // Verificar se já tem consentimento
    const existente = await Consentimentos.findOne({
      where: { id_perfis }
    });

    if (existente) {
      return res.status(400).json({ message: "Este paciente já tem um consentimento." });
    }

    // Criar consentimento com estado "em_falta"
    const consentimento = await Consentimentos.create({
      id_perfis,
      estado: "em_falta",
      ficheiro_assinado: null,
      data_assinatura: null
    });

    // Enviar email ao paciente com link para consentir
    try {
      const utilizador = await Utilizadores.findByPk(perfil.id_utilizadores);
      if (utilizador && utilizador.email) {
        const linkConsentir = `http://localhost:3000/consentimentos/${id_perfis}/assinar`;
        const assunto = "Consentimento RGPD - Clínica Dentária Clinimolelos";
        const corpoEmail = `
          <h2>Bem-vindo à Clínica Dentária Clinimolelos</h2>
          <p>Para utilizar a nossa aplicação, necessitamos que aceite os nossos termos de consentimento RGPD.</p>
          <p><strong>Clique no botão abaixo para consentir:</strong></p>
          <a href="${linkConsentir}" style="display: inline-block; padding: 10px 20px; background-color: #8B7355; color: white; text-decoration: none; border-radius: 5px;">
            Consentir
          </a>
          <p><em>Se não conseguir clicar, copie e cole este link no seu navegador:</em></p>
          <p>${linkConsentir}</p>
        `;

        await sendMail({
          to: utilizador.email,
          subject: assunto,
          body: corpoEmail
        });
      }
    } catch (emailError) {
      console.error("Erro ao enviar email:", emailError);
    }

    res.status(201).json({
      message: "Consentimento criado. Email enviado ao paciente.",
      consentimento
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Erro ao criar consentimento." });
  }
};


/**
 * MARCAR COMO ASSINADO (via email link)
 * PUT /consentimentos/:id_perfis/assinar
 */
exports.assinarConsentimento = async (req, res) => {
  try {
    const { id_perfis } = req.params;

    const consentimento = await Consentimentos.findOne({
      where: { id_perfis }
    });

    if (!consentimento) {
      return res.status(404).json({ message: "Consentimento não encontrado." });
    }

    await consentimento.update({
      estado: "assinado",
      data_assinatura: new Date()
    });

    res.json({ 
      message: "Consentimento assinado com sucesso!",
      consentimento 
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Erro ao assinar consentimento." });
  }
};


/**
 * UPLOAD DE FICHEIRO ASSINADO
 * PUT /consentimentos/:id_perfis/upload
 */
exports.carregarFicheiroAssinado = async (req, res) => {
  try {
    const { id_perfis } = req.params;

    // Validar ficheiro
    if (!req.file) {
      return res.status(400).json({ message: "Ficheiro é obrigatório." });
    }

    const consentimento = await Consentimentos.findOne({
      where: { id_perfis }
    });

    if (!consentimento) {
      return res.status(404).json({ message: "Consentimento não encontrado." });
    }

    // Upload ao Cloudinary
    try {
      const fileUrl = await uploadFile(
        req.file.buffer,
        `consentimento-assinado-${id_perfis}-${Date.now()}`,
        "consentimentos"
      );

      // Atualizar com URL do ficheiro
      await consentimento.update({
        ficheiro_assinado: fileUrl,
        estado: "assinado",
        data_assinatura: new Date()
      });

      // Buscar nome do paciente
      const perfil = await Perfis.findByPk(id_perfis);
      const nomePaciente = perfil ? perfil.nome : 'Paciente';

      // Enviar notificação para todos os gestores
      await notificarGestores(
        `{MEDICO} carregou o consentimento assinado do paciente ${nomePaciente}`,
        "Consentimento Assinado",
        10, // ID do tipo de notificação para upload de consentimento
        req
      );

      // Enviar notificação para o paciente
      await notificarPaciente(
        id_perfis,
        `O seu consentimento assinado foi carregado com sucesso`,
        "Consentimento Carregado",
        10 // ID do tipo de notificação
      );

      res.json({
        message: "Ficheiro assinado carregado com sucesso.",
        consentimento
      });

    } catch (uploadError) {
      console.error("Erro ao fazer upload:", uploadError);
      return res.status(500).json({ 
        message: "Erro ao fazer upload do ficheiro." 
      });
    }

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Erro ao processar ficheiro." });
  }
};

/**
 * VER DOCUMENTO ASSINADO
 * GET /consentimentos/:id_perfis/documento
 */
exports.verDocumento = async (req, res) => {
  try {
    const { id_perfis } = req.params;

    const consentimento = await Consentimentos.findOne({
      where: { id_perfis }
    });

    if (!consentimento) {
      return res.status(404).json({ message: "Consentimento não encontrado." });
    }

    if (!consentimento.ficheiro_assinado) {
      return res.status(404).json({ message: "Nenhum documento assinado disponível." });
    }

    res.json({
      ficheiro_url: consentimento.ficheiro_assinado,
      data_assinado: consentimento.data_assinatura
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Erro ao obter documento." });
  }
};
