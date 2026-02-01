const Consultas = require('../models/Consultas');
const Notificacoes = require('../models/Notificacoes');
const Utilizadores = require('../models/Utilizadores');
const Perfis = require('../models/Perfis');
const Medicos = require('../models/Medicos');
const DiasBloqueados = require("../models/diasBloqueados");
const HorariosPontuais = require("../models/horariosPontuais");
const TipoConsultas = require("../models/TipoConsultas");
const TipoMarcacao = require("../models/TipoMarcacao");
const Documentos = require('../models/Documentos');
const { Op } = require("sequelize");

// ================= HELPER: ENVIAR NOTIFICAÇÃO PARA GESTORES =================
async function notificarGestores(descricao, designacao, id_tipo_notificacoes, req) {
  try {
    // Buscar todos os gestores (id_tipo_utilizadores = 2)
    const gestores = await Utilizadores.findAll({
      where: { id_tipo_utilizadores: 2 },
      attributes: ['id_utilizadores']
    });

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


exports.criarConsulta = async (req, res) => {
    try {
        const {
            id_perfis,
            id_medicos,
            id_tipo_marcacao,
            id_tipo_consultas,
            data_consulta,
            horario_inicio,
            horario_fim,
            observacoes
        } = req.body;

        // ===============================
        // 1️⃣ VERIFICAR DIA BLOQUEADO
        // ===============================
        const diaBloqueado = await DiasBloqueados.findOne({
            where: {
                id_medicos,
                data: data_consulta
            }
        });

        if (diaBloqueado) {
            // verificar se existe horário pontual válido
            const horarioPontual = await HorariosPontuais.findOne({
                where: {
                    id_medicos,
                    data: data_consulta,
                    horario_inicio: { [Op.lte]: horario_inicio },
                    horario_fim: { [Op.gte]: horario_fim }
                }
            });

            if (!horarioPontual) {
                return res.status(400).json({
                    message: "Este dia está bloqueado para este médico."
                });
            }
        }

        // ===============================
        // 2️⃣ CRIAR CONSULTA
        // ===============================
        const consulta = await Consultas.create({
            id_perfis,
            id_medicos,
            id_tipo_marcacao,
            id_tipo_consultas,
            data_consulta,
            horario_inicio,
            horario_fim,
            observacoes
        });

        // ===============================
        // 3️⃣ BUSCAR UTILIZADOR DO PACIENTE
        // ===============================
        const pacientePerfil = await Perfis.findByPk(id_perfis);
        const pacienteUser = pacientePerfil
            ? await Utilizadores.findByPk(pacientePerfil.id_utilizadores)
            : null;

        // ===============================
        // 4️⃣ NOTIFICAÇÃO PACIENTE
        // ===============================
        await Notificacoes.create({
            descricao: `A sua consulta foi marcada para ${data_consulta} às ${horario_inicio}.`,
            designacao: "Marcação de Consulta",
            id_perfis: id_perfis,
            id_utilizadores: pacienteUser ? pacienteUser.id_utilizadores : null,
            id_tipo_notificacoes: 2
        });

        // ===============================
        // 5️⃣ NOTIFICAÇÃO TODOS OS GESTORES
        // ===============================
        const pacienteNome = pacientePerfil ? pacientePerfil.nome : 'Paciente';
        await notificarGestores(
            `{MEDICO} marcou uma consulta para o paciente ${pacienteNome}`,
            "Marcação de Consulta",
            2,
            req
        );

        return res.status(201).json({
            message: "Consulta criada com sucesso!",
            consulta
        });

    } catch (error) {
        console.error(error);
        return res.status(500).json({ message: "Erro ao criar consulta." });
    }
};


// =======================================================
// EDITAR CONSULTA
// =======================================================
exports.editarConsulta = async (req, res) => {
    try {
        const { id_consultas } = req.params;

        const consulta = await Consultas.findByPk(id_consultas);

        if (!consulta)
            return res.status(404).json({ message: "Consulta não encontrada." });

        await consulta.update(req.body);

        const paciente = await Utilizadores.findOne({
            where: { id_perfis: consulta.id_perfis }
        });

        await Notificacoes.create({
            descricao: `A sua consulta foi alterada para ${consulta.data_consulta} às ${consulta.horario_inicio}.`,
            designacao: "Atualização de Consulta",
            id_perfis: consulta.id_perfis,
            id_utilizadores: paciente?.id_utilizadores || null,
            id_tipo_notificacoes: 6
        });

        // Notificar todos os gestores
        const pacientePerfil = await Perfis.findByPk(consulta.id_perfis);
        const pacienteNome = pacientePerfil ? pacientePerfil.nome : 'Paciente';
        await notificarGestores(
            `{MEDICO} atualizou a consulta do paciente ${pacienteNome}`,
            "Atualização de Consulta",
            6,
            req
        );

        res.json({
            message: "Consulta atualizada com sucesso!",
            consulta
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Erro ao editar consulta." });
    }
};

// =======================================================
// DESMARCAR CONSULTA
// =======================================================
exports.desmarcarConsulta = async (req, res) => {
    try {
        const { id_consultas } = req.params;

        const consulta = await Consultas.findByPk(id_consultas);

        if (!consulta) {
            return res.status(404).json({ message: "Consulta não encontrada." });
        }

        // Notificar paciente
        const pacienteUser = await Utilizadores.findOne({
            where: { id_perfis: consulta.id_perfis }
        });

        await Notificacoes.create({
            descricao: `A sua consulta de ${consulta.data_consulta} às ${consulta.horario_inicio} foi desmarcada.`,
            designacao: "Desmarcação de Consulta",
            id_perfis: consulta.id_perfis,
            id_utilizadores: pacienteUser?.id_utilizadores || null,
            id_tipo_notificacoes: 1
        });

        // Notificar todos os gestores
        const pacientePerfil = await Perfis.findByPk(consulta.id_perfis);
        const pacienteNome = pacientePerfil ? pacientePerfil.nome : 'Paciente';
        await notificarGestores(
            `{MEDICO} desmarcou a consulta do paciente ${pacienteNome}`,
            "Desmarcação de Consulta",
            1,
            req
        );

        // Eliminar consulta
        await consulta.destroy();

        res.json({ message: "Consulta desmarcada com sucesso!" });

    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Erro ao desmarcar consulta." });
    }
};


// =======================================================
// CANCELAR CONSULTA (SEM DELETE)
// =======================================================
exports.cancelarConsulta = async (req, res) => {
  try {
    const { id_consultas } = req.params;

    const consulta = await Consultas.findByPk(id_consultas);
    if (!consulta) {
      return res.status(404).json({ message: "Consulta não encontrada." });
    }

    await consulta.update({ estado: "cancelada" });

    await Notificacoes.create({
      descricao: "A sua consulta foi cancelada.",
      designacao: "Cancelamento de Consulta",
      id_perfis: consulta.id_perfis,
      id_utilizadores: null,
      id_tipo_notificacoes: 1
    });

    res.json({ message: "Consulta cancelada com sucesso." });

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Erro ao cancelar consulta." });
  }
};

// =======================================================
// LISTAGENS
// =======================================================
exports.listarConsultasPaciente = async (req, res) => {
    try {
        const id_perfil = req.user.id_perfis;

        const consultas = await Consultas.findAll({
            where: { id_perfis: id_perfil },
            include: [
                {
                    model: Medicos,
                    attributes: ['nome_med']
                },
                {
                    model: TipoConsultas,
                    attributes: ['designacao', 'duracao']
                }
            ],
            order: [['data_consulta', 'ASC'], ['horario_inicio', 'ASC']]
        });

        res.json({ consultas });

    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Erro ao listar consultas do paciente." });
    }
};

exports.listarConsultasPorPacienteGestor = async (req, res) => {
    try {
        const { id_perfis } = req.params;

        const consultas = await Consultas.findAll({
            where: { id_perfis },
            include: [
                {
                    model: Medicos,
                    attributes: ['nome_med']
                },
                {
                    model: TipoConsultas,
                    attributes: ['designacao']
                },
                {
                    model: require('../models/Documentos'),
                    attributes: ['id_documentos', 'titulo', 'url', 'id_tipo_documentos']
                }
            ],
            order: [['data_consulta', 'DESC'], ['horario_inicio', 'DESC']]
        });

        res.json({ consultas });

    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Erro ao listar consultas do paciente." });
    }
};


exports.listarTodasConsultas = async (req, res) => {
    try {
        if (req.user.id_tipo_utilizadores !== 2) {
            return res.status(403).json({ message: "Apenas gestores podem ver todas as consultas." });
        }

        const consultas = await Consultas.findAll({
            include: [
                {
                    model: Medicos,
                    attributes: ['nome_med']
                },
                {
                    model: Perfis,
                    attributes: ['nome']
                },
                {
                    model: TipoConsultas,
                    attributes: ['designacao']
                }
            ],
            order: [['data_consulta', 'ASC'], ['horario_inicio', 'ASC']]
        });

        res.json({ consultas });

    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Erro ao listar consultas." });
    }
};


exports.listarConsultasPorMedico = async (req, res) => {
    try {
        const { id_medicos } = req.params;

        const medicoExiste = await Medicos.findByPk(id_medicos);
        if (!medicoExiste) {
            return res.status(404).json({ message: "Médico não encontrado." });
        }

        const consultas = await Consultas.findAll({
            where: { id_medicos },
            include: [
                {
                    model: Perfis,
                    attributes: ['nome']
                },
                {
                    model: TipoConsultas,
                    attributes: ['designacao']
                }
            ],
            order: [['data_consulta', 'ASC'], ['horario_inicio', 'ASC']]
        });

        res.json({ consultas });

    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Erro ao listar consultas do médico." });
    }
};


exports.listarConsultasPorIntervalo = async (req, res) => {
    try {
        const { inicio, fim, id_medicos } = req.query;

        const where = {
            data_consulta: {
                [Op.between]: [inicio, fim]
            }
        };

        if (id_medicos) {
            where.id_medicos = id_medicos;
        }

        const consultas = await Consultas.findAll({
            where,
            order: [["data_consulta", "ASC"], ["horario_inicio", "ASC"]]
        });

        res.json({ consultas });

    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Erro ao listar consultas." });
    }
};

exports.verConsultaDetalhes = async (req, res) => {
  try {
    const { id_consultas } = req.params;

    const consulta = await Consultas.findByPk(id_consultas, {
      include: [
        {
          model: Perfis,
          attributes: ["id_perfis", "nome"]
        },
        {
          model: Medicos,
          attributes: ["id_medicos", "nome_med"]
        },
        {
          model: TipoConsultas,
          attributes: ["designacao"]
        },
        {
          model: TipoMarcacao,
          attributes: ["designacao"]
        }
      ]
    });

    if (!consulta) {
      return res.status(404).json({
        message: "Consulta não encontrada."
      });
    }

    return res.json({
      id_consultas: consulta.id_consultas,
      data_consulta: consulta.data_consulta,
      horario_inicio: consulta.horario_inicio,
      horario_fim: consulta.horario_fim,
      estado: consulta.estado,
      observacoes: consulta.observacoes,

      paciente: consulta.Perfis
        ? {
            id_perfis: consulta.Perfis.id_perfis,
            nome: consulta.Perfis.nome
          }
        : null,

      medico: consulta.Medicos
        ? {
            id_medicos: consulta.Medicos.id_medicos,
            nome: consulta.Medicos.nome_med
          }
        : null,

      tipo_consulta: consulta.TipoConsultas
        ? consulta.TipoConsultas.designacao
        : null,

      tipo_marcacao: consulta.TipoMarcacao
        ? consulta.TipoMarcacao.designacao
        : null
    });

  } catch (error) {
    console.error(error);
    return res.status(500).json({
      message: "Erro ao obter detalhes da consulta."
    });
  }
};
