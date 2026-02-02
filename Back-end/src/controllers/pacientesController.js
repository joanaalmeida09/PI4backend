const bcrypt = require("bcrypt");
const crypto = require("crypto");
const { Op } = require("sequelize");

// Importar modelos diretamente para evitar erros de undefined (circular dependencies)
const Utilizadores = require("../models/Utilizadores");
const Perfis = require("../models/Perfis");
const Consentimentos = require("../models/Consentimentos");
const HistoricoDentario = require("../models/HistoricosDentario");
const PlanosTratamento = require("../models/PlanosTratamento");
const HistoricoMedico = require("../models/HistoricosMedicos");
const ExamesClinicos = require("../models/ExamesClinico");
const HabitosEstilosVida = require("../models/HabitosEstilosVida");
const Medicos = require("../models/Medicos");
const Notificacoes = require("../models/Notificacoes");

const { uploadFile } = require("../services/cloudinaryService");
const { sendMail } = require("./controllerEmail");

// ================= HELPER: ENVIAR NOTIFICAÇÃO PARA GESTORES =================
async function notificarGestores(descricao, designacao, id_tipo_notificacoes, req) {
  try {
    console.log('🔔 Iniciando notificação...');
    console.log('req.user:', req.user);
    
    // Buscar todos os gestores (id_tipo_utilizadores = 2)
    const gestores = await Utilizadores.findAll({
      where: { id_tipo_utilizadores: 2 },
      attributes: ['id_utilizadores']
    });
    
    console.log(`📋 Encontrados ${gestores.length} gestores`);

    // Buscar nome do médico que fez a ação
    let medicoNome = "Médico";
    if (req.user && req.user.id_utilizadores) {
      console.log(`🔍 Buscando médico com id_utilizadores: ${req.user.id_utilizadores}`);
      const medico = await Medicos.findOne({
        where: { id_utilizadores: req.user.id_utilizadores },
        attributes: ['nome_med']
      });
      console.log('👨‍⚕️ Médico encontrado:', medico);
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
    console.error("Stack:", error.stack);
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

// ================= EMAIL (DESLIGADO) =================
const emailHTML = ({ email, password }) => `
<div style="background:#f6f6f6; padding:30px; font-family:Arial">
  <div style="max-width:520px; margin:auto; background:#fff; padding:20px; border-radius:8px">
    <h2>Bem-vindo à Clinimolelos</h2>
    <p>A sua conta foi criada com sucesso.</p>

    <div style="background:#f4f4f4; padding:15px; border-radius:6px">
      <p><b>Email:</b> ${email}</p>
      <p><b>Palavra-passe:</b> ${password}</p>
    </div>

    <p style="font-size:13px;color:#666">
      Altere a palavra-passe no primeiro login.
    </p>
  </div>
</div>
`;

// ================= CRIAR PACIENTE =================
exports.criarPaciente = async (req, res) => {
  try {
    const {
      email,
      nome,
      n_utente,
      data_nasc,
      contacto_tel,
      profissao,
      morada,
      cod_postal,
      nif,
      id_generos,
      id_estados_civis,
      id_subsistemas_saude
    } = req.body;

    // validações básicas
    if (!email || !nome) {
      return res.status(400).json({
        message: "Email e nome são obrigatórios."
      });
    }

    // verificar se já existe
    const existente = await Utilizadores.findOne({ where: { email } });
    if (existente) {
      return res.status(409).json({
        message: "Já existe um utilizador com este email."
      });
    }

    // gerar password temporária
    const passwordPlain = crypto.randomBytes(4).toString("hex");
    console.log(`DEBUG: Password gerada para ${email}: ${passwordPlain}`);
    const passwordHash = await bcrypt.hash(passwordPlain, 10);

    // criar utilizador
    const utilizador = await Utilizadores.create({
      email,
      palavra_passe: passwordHash,
      id_tipo_utilizadores: 1 // paciente
    });

    // criar perfil
    const perfil = await Perfis.create({
      id_utilizadores: utilizador.id_utilizadores,
      nome,
      n_utente,
      data_nasc,
      contacto_tel,
      profissao,
      morada,
      cod_postal,
      nif,
      id_generos,
      id_estados_civis,
      id_subsistemas_saude,
      ativo: true
    });

    // associar perfil ao utilizador
    await utilizador.update({
      id_perfis: perfil.id_perfis
    });

    // criar consentimento
    await Consentimentos.create({
      id_perfis: perfil.id_perfis,
      estado: "em_falta"
    });

    // Enviar notificação para todos os gestores
    await notificarGestores(
      `{MEDICO} criou o paciente ${nome}`,
      "Novo Paciente",
      7, // ID do tipo de notificação para criação de paciente
      req
    );

    res.status(201).json({
      message: "Paciente criado com sucesso. Credenciais enviadas por email.",
      id_perfis: perfil.id_perfis
    });

    sendMail({
      to: email,
      subject: "Acesso à Clinimolelos",
      body: emailHTML({
        email,
        password: passwordPlain
      })
    }).catch(err => {
      console.error("Erro ao enviar email:", err.message);
    });

  } catch (error) {
    console.error("ERRO AO CRIAR PACIENTE:", error);

    // Retornar a mensagem específica do erro para ajudar no debug
    return res.status(500).json({
      message: "Erro ao criar paciente: " + error.message,
      originalError: error
    });
  }
};

// ================= HISTÓRICO DENTÁRIO =================
exports.adicionarHistoricoDentario = async (req, res) => {
    try {
        const { id_perfis } = req.params;
        const { mot_consulta, cond_preexistentes, trat_ant, exp_anestesia, sensibilidade, ficheiro_consentimento_url, ficheiro_nomes } = req.body;

        // Procurar se já existe um histórico para este perfil
        const historicoExistente = await HistoricoDentario.findOne({ where: { id_perfis } });

        if (historicoExistente) {
            // Atualizar o existente
            await historicoExistente.update({
                mot_consulta,
                cond_preexistentes,
                trat_ant,
                exp_anestesia,
                sensibilidade,
                ficheiro_consentimento_url,
                ficheiro_nomes
            });
            return res.json({ message: "Histórico dentário atualizado.", historico: historicoExistente });
        }

        // Criar novo se não existir
        const historico = await HistoricoDentario.create({
            id_perfis,
            mot_consulta,
            cond_preexistentes,
            trat_ant,
            exp_anestesia,
            sensibilidade,
            ficheiro_consentimento_url,
            ficheiro_nomes,
            data: new Date()
        });

        res.status(201).json({ message: "Histórico dentário adicionado.", historico });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Erro ao adicionar/atualizar histórico dentário." });
    }
};

// ================= PLANO DE TRATAMENTO =================
exports.adicionarPlanoTratamento = async (req, res) => {
    try {
        const { id_perfis } = req.params;
        const { nome_plano, observacoes } = req.body;
        
        // Usar ID do utilizador logado
        const id_utilizadores = req.user.id_utilizadores;

        let ficheiro_url = null;
        let nome_ficheiro = null;
        if (req.files && req.files.length > 0) {
            const file = req.files[0]; 
            const fileUrl = await uploadFile(
                file.buffer, 
                `plano-${id_perfis}-${Date.now()}`, 
                'planos_tratamento'
            );
            ficheiro_url = fileUrl;
            nome_ficheiro = file.originalname;
        }

        const plano = await PlanosTratamento.create({
            id_perfis,
            id_utilizadores,
            nome_plano,
            observacoes,
            ficheiro_url,
            nome_ficheiro,
            data_criacao: new Date()
        });

        res.status(201).json({ message: "Plano de tratamento adicionado.", plano });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Erro ao adicionar plano de tratamento." });
    }
};

// ================= HISTÓRICO MÉDICO =================
exports.adicionarHistoricoMedico = async (req, res) => {
    try {
        const { id_perfis } = req.params;
        const { condicoes_saude, medicamentos, alergias, cirurgias_ant, internamentos, gravidez } = req.body;

        const historicoExistente = await HistoricoMedico.findOne({ where: { id_perfis } });

        if (historicoExistente) {
            await historicoExistente.update({
                condicoes_saude,
                medicamentos,
                alergias,
                cirurgias_ant,
                internamentos,
                gravidez: gravidez === 'true' || gravidez === true
            });
            return res.json({ message: "Histórico médico atualizado.", historico: historicoExistente });
        }

        const historico = await HistoricoMedico.create({
            id_perfis,
            condicoes_saude,
            medicamentos,
            alergias,
            cirurgias_ant,
            internamentos,
            gravidez: gravidez === 'true' || gravidez === true,
            data: new Date()
        });

        res.status(201).json({ message: "Histórico médico adicionado.", historico });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Erro ao adicionar/atualizar histórico médico." });
    }
};

// ================= EXAMES CLÍNICOS =================
exports.adicionarExamesClinicos = async (req, res) => {
    try {
        const { id_perfis } = req.params;
        const { tipo_exame } = req.body;

        // Obter médico logado (opcional)
        const medico = await Medicos.findOne({ where: { id_utilizadores: req.user.id_utilizadores } });
        const id_medicos = medico ? medico.id_medicos : null;

        let ficheiro_url = null;
        let nome_ficheiro = null;

        if (req.files && req.files.length > 0) {
            const file = req.files[0];
            const fileUrl = await uploadFile(
                file.buffer, 
                `exame-${id_perfis}-${Date.now()}`, 
                'exames_clinicos'
            );
            ficheiro_url = fileUrl;
            nome_ficheiro = file.originalname;
        }

        const exame = await ExamesClinicos.create({
            id_perfis,
            id_medicos,
            tipo_exame,
            ficheiro_url,
            nome_ficheiro,
            data_upload: new Date()
        });

        res.status(201).json({ message: "Exame clínico adicionado.", exame });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Erro ao adicionar exame clínico." });
    }
};

// ================= HÁBITOS E ESTILO DE VIDA =================
exports.adicionarHabitos = async (req, res) => {
    try {
        const { id_perfis } = req.params;
        const { higiene_oral, alimentacao, consumo_substancias, bruxismo, ativ_desportiva } = req.body;

        const habitosExistentes = await HabitosEstilosVida.findOne({ where: { id_perfis } });

        if (habitosExistentes) {
            await habitosExistentes.update({
                higiene_oral,
                alimentacao,
                consumo_substancias,
                bruxismo,
                ativ_desportiva
            });
            return res.json({ message: "Hábitos atualizados.", habitos: habitosExistentes });
        }

        const habitos = await HabitosEstilosVida.create({
            id_perfis,
            higiene_oral,
            alimentacao,
            consumo_substancias,
            bruxismo,
            ativ_desportiva,
            data: new Date()
        });

        res.status(201).json({ message: "Hábitos adicionados.", habitos });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Erro ao adicionar/atualizar hábitos." });
    }
};

// ================= ATUALIZAR NOTAS =================
exports.atualizarNotas = async (req, res) => {
  try {
    const { id_perfis } = req.params;
    const { notas } = req.body;

    const perfil = await Perfis.findByPk(id_perfis);
    if (!perfil) {
      return res.status(404).json({ message: "Perfil não encontrado." });
    }

    await perfil.update({ notas });

    res.json({
      message: "Notas atualizadas com sucesso.",
      notas
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Erro ao atualizar notas." });
  }
};

// ================= EDITAR PERFIL COMPLETO =================
exports.editarPerfilCompleto = async (req, res) => {
  try {
    const { id_perfis } = req.params;

    const perfil = await Perfis.findByPk(id_perfis);
    if (!perfil) {
      return res.status(404).json({ message: "Perfil não encontrado." });
    }

    await perfil.update({
      nome: req.body.nome ?? perfil.nome,
      data_nasc: req.body.data_nasc ?? perfil.data_nasc,
      contacto_tel: req.body.contacto_tel ?? perfil.contacto_tel,
      profissao: req.body.profissao ?? perfil.profissao,
      morada: req.body.morada ?? perfil.morada,
      cod_postal: req.body.cod_postal ?? perfil.cod_postal,
      nif: req.body.nif ?? perfil.nif,
      id_generos: req.body.id_generos ?? perfil.id_generos,
      id_estados_civis: req.body.id_estados_civis ?? perfil.id_estados_civis,
      id_subsistemas_saude: req.body.id_subsistemas_saude ?? perfil.id_subsistemas_saude,

      historico_dentario: req.body.historico_dentario ?? perfil.historico_dentario,
      historico_medico: req.body.historico_medico ?? perfil.historico_medico,
      habitos_vida: req.body.habitos_vida ?? perfil.habitos_vida,
      plano_tratamento: req.body.plano_tratamento ?? perfil.plano_tratamento,
      notas: req.body.notas ?? perfil.notas
    });

    // Enviar notificação para todos os gestores
    await notificarGestores(
      `{MEDICO} editou o paciente ${perfil.nome}`,
      "Paciente Editado",
      8, // ID do tipo de notificação para edição de paciente
      req
    );

    // Enviar notificação para o paciente
    await notificarPaciente(
      id_perfis,
      `O seu perfil foi atualizado`,
      "Perfil Atualizado",
      8 // ID do tipo de notificação
    );

    res.json({
      message: "Perfil atualizado com sucesso.",
      perfil
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Erro ao atualizar perfil." });
  }
};

// ================= PESQUISAR PACIENTES =================
exports.pesquisarPacientes = async (req, res) => {
  try {
    const { query } = req.query;

    const wherePerfil = { ativo: true };

    if (query) {
      wherePerfil.nome = { [Op.iLike]: `%${query}%` };
    }

    const pacientes = await Perfis.findAll({
      attributes: ["id_perfis", "nome"],
      where: wherePerfil,
      include: [{
        model: Utilizadores,
        attributes: ["email"]
      }],
      limit: 10,
      order: [["nome", "ASC"]]
    });

    res.json(pacientes);

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Erro ao pesquisar pacientes." });
  }
};

// ================= OBTER PACIENTE =================
exports.obterPaciente = async (req, res) => {
  try {
    const { id_perfis } = req.params;

    // Importar modelos necessários
    const Genero = require("../models/Genero");
    const EstadoCivil = require("../models/EstadoCivil");
    const SubsistemaSaude = require("../models/SubsistemasSaude");

    // Buscar perfil com as associações
    let paciente = await Perfis.findByPk(id_perfis, {
      include: [
        {
          model: Genero,
          attributes: ['id_generos', 'designacao']
        },
        {
          model: EstadoCivil,
          attributes: ['id_estados_civis', 'designacao']
        },
        {
          model: SubsistemaSaude,
          attributes: ['id_subsistemas_saude', 'designacao']
        }
      ]
    });

    if (!paciente) {
      return res.status(404).json({ message: "Paciente não encontrado." });
    }

    // Converter para objeto simples
    paciente = paciente.toJSON();

    // Buscar utilizador manualmente para garantir o email
    const utilizador = await Utilizadores.findByPk(paciente.id_utilizadores);
    
    // Adicionar dados do utilizador ao objeto paciente
    if (utilizador) {
      paciente.Utilizador = {
        email: utilizador.email
      };
    }

    res.json({ paciente });

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Erro ao obter paciente." });
  }
};

// ================= OBTER MEU PERFIL (PACIENTE LOGADO) =================
exports.obterMeuPerfil = async (req, res) => {
  try {
    const id_perfis = req.user.id_perfis;

    if (!id_perfis) {
      return res.status(400).json({ message: "ID do perfil não encontrado no token." });
    }

    // Importar modelos necessários
    const Genero = require("../models/Genero");
    const EstadoCivil = require("../models/EstadoCivil");
    const SubsistemaSaude = require("../models/SubsistemasSaude");

    // Buscar perfil com as associações
    let paciente = await Perfis.findByPk(id_perfis, {
      include: [
        {
          model: Genero,
          attributes: ['id_generos', 'designacao']
        },
        {
          model: EstadoCivil,
          attributes: ['id_estados_civis', 'designacao']
        },
        {
          model: SubsistemaSaude,
          attributes: ['id_subsistemas_saude', 'designacao']
        }
      ]
    });

    if (!paciente) {
      return res.status(404).json({ message: "Perfil não encontrado." });
    }

    paciente = paciente.toJSON();

    const utilizador = await Utilizadores.findByPk(paciente.id_utilizadores);
    
    if (utilizador) {
      paciente.Utilizador = {
        email: utilizador.email
      };
    }

    res.json({ paciente });

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Erro ao obter perfil." });
  }
};

// ================= LISTAR TODOS =================
exports.listarTodosPacientes = async (req, res) => {
  try {
    const pacientes = await Perfis.findAll({
      where: { 
        ativo: true 
      },
      attributes: ["id_perfis", "nome"],
      order: [["id_perfis", "DESC"]]
    });

    return res.json(pacientes);

  } catch (error) {
    console.error("ERRO AO LISTAR PACIENTES:", error.message);
    res.status(500).json({ message: "Erro ao listar pacientes.", error: error.message });
  }
};

// ================= REMOVER (INATIVAR) PACIENTE =================
exports.removerPaciente = async (req, res) => {
  try {
    const { id_perfis } = req.params;

    const perfil = await Perfis.findByPk(id_perfis);
    if (!perfil) {
      return res.status(404).json({ message: "Perfil não encontrado." });
    }

    // Soft delete: apenas muda o estado para inativo
    await perfil.update({ ativo: false });

    // Enviar notificação para todos os gestores
    await notificarGestores(
      `{MEDICO} eliminou o paciente ${perfil.nome}`,
      "Paciente Eliminado",
      9, // ID do tipo de notificação para eliminação de paciente
      req
    );

    res.json({ message: "Paciente inativado com sucesso." });

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Erro ao remover paciente." });
  }
};
