const Consultas = require("../models/Consultas");
const DiasBloqueados = require("../models/diasBloqueados");
const HorariosPontuais = require("../models/horariosPontuais");
const Medicos = require("../models/Medicos");
const Perfis = require("../models/Perfis");
const TipoConsultas = require("../models/TipoConsultas");
const { Op } = require("sequelize");

/**
 * 🔹 FUNÇÃO AUXILIAR
 * Calcula ocupação do dia (baixa / media / cheia)
 */
function calcularOcupacao(totalConsultas) {
  if (totalConsultas === 0) return "livre";
  if (totalConsultas <= 5) return "baixa";
  if (totalConsultas <= 10) return "media";
  return "cheia";
}

/**
 * 📅 AGENDA MENSAL
 * Usada no calendário mensal (todos ou por médico)
 */
exports.agendaMensal = async (req, res) => {
  try {
    const { ano, mes, id_medicos } = req.query;

    const inicio = `${ano}-${mes}-01`;
    const fim = `${ano}-${mes}-31`;

    const whereConsultas = {
      data_consulta: { [Op.between]: [inicio, fim] },
      estado: "confirmada"
    };

    if (id_medicos) {
      whereConsultas.id_medicos = id_medicos;
    }

    // Consultas do mês
    const consultas = await Consultas.findAll({
      where: whereConsultas,
      include: [
        {
          model: Medicos,
          attributes: ['id_medicos', 'nome_med', 'alcunha']
        }
      ]
    });

    // Dias bloqueados
    const diasBloqueados = await DiasBloqueados.findAll({
      where: {
        data: { [Op.between]: [inicio, fim] },
        ...(id_medicos && { id_medicos })
      }
    });

    // Agrupar por dia
    const mapaDias = {};

    consultas.forEach(c => {
      const dia = c.data_consulta;
      if (!mapaDias[dia]) mapaDias[dia] = [];
      mapaDias[dia].push(c);
    });

    const resposta = Object.keys(mapaDias).map(dia => {
      // Agrupar médicos únicos deste dia
      const medicosUnicos = [];
      const idsVistos = new Set();
      
      mapaDias[dia].forEach(consulta => {
        if (consulta.Medico && !idsVistos.has(consulta.Medico.id_medicos)) {
          idsVistos.add(consulta.Medico.id_medicos);
          medicosUnicos.push({
            id_medicos: consulta.Medico.id_medicos,
            nome_med: consulta.Medico.nome_med,
            alcunha: consulta.Medico.alcunha
          });
        }
      });

      return {
        data: dia,
        total_consultas: mapaDias[dia].length,
        ocupacao: calcularOcupacao(mapaDias[dia].length),
        bloqueado: diasBloqueados.some(d => d.data === dia),
        medicos: medicosUnicos,
        consultas: mapaDias[dia]
      };
    });

    res.json(resposta);

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Erro ao carregar agenda mensal." });
  }
};

/**
 * 📆 AGENDA SEMANAL
 */
exports.agendaSemanal = async (req, res) => {
  try {
    const { inicio, fim, id_medicos } = req.query;

    const where = {
      data_consulta: { [Op.between]: [inicio, fim] },
      estado: "confirmada"
    };

    if (id_medicos) {
      where.id_medicos = id_medicos;
    }

    const consultas = await Consultas.findAll({
      where: whereConsultas,
      include: [
        {
          model: Medicos,
          attributes: ['nome_med', 'alcunha']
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
      order: [["data_consulta", "ASC"], ["horario_inicio", "ASC"]]
    });

    res.json(consultas);

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Erro ao carregar agenda semanal." });
  }
};

/**
 * 📌 CONSULTAS DE UM DIA (barra lateral)
 */
exports.consultasPorDia = async (req, res) => {
  try {
    const { data, id_medicos } = req.query;

    const where = {
      data_consulta: data,
      estado: "confirmada"
    };

    if (id_medicos) {
      where.id_medicos = id_medicos;
    }

    let consultas = await Consultas.findAll({
      where: where,
      include: [
        {
          model: Medicos,
          attributes: ['id_medicos','nome_med', 'alcunha']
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
      order: [["horario_inicio", "ASC"]]
    });

    // Formatar hora para HH:mm
    consultas = consultas.map(c => {
      if (c.horario_inicio) {
        const [hh, mm] = c.horario_inicio.split(":");
        c.horario_inicio = `${hh}:${mm}`;
      }
      if (c.horario_fim) {
        const [hh, mm] = c.horario_fim.split(":");
        c.horario_fim = `${hh}:${mm}`;
      }
      return c;
    });

    res.json(consultas);

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Erro ao listar consultas do dia." });
  }
};

/**
 * 🔒 VERIFICAR SE DIA ESTÁ BLOQUEADO
 */
exports.diaBloqueado = async (req, res) => {
  try {
    const { data, id_medicos } = req.query;

    const bloqueio = await DiasBloqueados.findOne({
      where: {
        data,
        ...(id_medicos && { id_medicos })
      }
    });

    res.json({
      bloqueado: !!bloqueio,
      motivo: bloqueio?.motivo || null
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Erro ao verificar bloqueio." });
  }
};

/**
 * ⏰ HORÁRIOS PONTUAIS DO DIA
 */
exports.horariosPontuaisPorDia = async (req, res) => {
  try {
    const { data, id_medicos } = req.query;

    const where = { data };

    if (id_medicos) {
      where.id_medicos = id_medicos;
    }

    const horarios = await HorariosPontuais.findAll({
      where,
      order: [["hora_inicio", "ASC"]]
    });

    res.json(horarios);

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Erro ao listar horários pontuais." });
  }
};
