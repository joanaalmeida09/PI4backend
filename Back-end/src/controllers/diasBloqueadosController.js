const DiasBloqueados = require("../models/diasBloqueados");
const Medicos = require("../models/Medicos");
const Utilizadores = require("../models/Utilizadores");

/* ===============================
   BLOQUEAR DIA
   POST /dias-bloqueados
================================ */
exports.bloquearDia = async (req, res) => {
  try {
    const { data, motivo } = req.body;

    const utilizador = await Utilizadores.findByPk(req.user.id_utilizadores);

    //Só tipo 2 (gestor / médico / admin)
    if (!utilizador || utilizador.id_tipo_utilizadores !== 2) {
      return res.status(403).json({
        message: "Apenas médicos/gestores podem bloquear dias."
      });
    }

    const medico = await Medicos.findOne({
      where: { id_utilizadores: utilizador.id_utilizadores }
    });

    if (!medico) {
      return res.status(403).json({
        message: "Perfil de médico não encontrado."
      });
    }

    const jaBloqueado = await DiasBloqueados.findOne({
      where: { id_medicos: medico.id_medicos, data }
    });

    if (jaBloqueado) {
      return res.status(400).json({
        message: "Este dia já está bloqueado."
      });
    }

    const bloqueio = await DiasBloqueados.create({
      id_medicos: medico.id_medicos,
      data,
      motivo
    });

    res.status(201).json({
      message: "Dia bloqueado com sucesso.",
      bloqueio
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Erro ao bloquear dia." });
  }
};

/* ===============================
   LISTAR DIAS BLOQUEADOS (PÚBLICO - PARA PACIENTES)
   GET /dias-bloqueados
================================ */
exports.listarDiasBloqueadosPublico = async (req, res) => {
  try {
    // Sem autenticação - acessível para pacientes verem quando a clínica está fechada
    const dias = await DiasBloqueados.findAll({
      include: [{
        model: Medicos,
        as: 'Medico', // Assumindo que há associação no modelo
        attributes: ['nome_med'] // Incluir nome do médico se necessário
      }],
      order: [["data", "ASC"]]
    });

    res.json({ dias });

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Erro ao listar dias bloqueados." });
  }
};

/* ===============================
   LISTAR DIAS BLOQUEADOS (PARA MÉDICO AUTENTICADO)
   GET /dias-bloqueados/medico
================================ */
exports.listarDiasBloqueadosMedico = async (req, res) => {
  try {
    const utilizador = await Utilizadores.findByPk(req.user.id_utilizadores);

    // Só tipo 2
    if (!utilizador || utilizador.id_tipo_utilizadores !== 2) {
      return res.status(403).json({
        message: "Sem permissões."
      });
    }

    const medico = await Medicos.findOne({
      where: { id_utilizadores: utilizador.id_utilizadores }
    });

    if (!medico) {
      return res.status(403).json({
        message: "Perfil de médico não encontrado."
      });
    }

    const dias = await DiasBloqueados.findAll({
      where: { id_medicos: medico.id_medicos },
      order: [["data", "ASC"]]
    });

    res.json({ dias });

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Erro ao listar dias bloqueados." });
  }
};

/* ===============================
   DESBLOQUEAR DIA
   DELETE /dias-bloqueados/:id
================================ */
exports.removerBloqueio = async (req, res) => {
  try {
    const { id_dias_bloqueados } = req.params;

    const utilizador = await Utilizadores.findByPk(req.user.id_utilizadores);

    //Só tipo 2
    if (!utilizador || utilizador.id_tipo_utilizadores !== 2) {
      return res.status(403).json({
        message: "Sem permissões."
      });
    }

    const medico = await Medicos.findOne({
      where: { id_utilizadores: utilizador.id_utilizadores }
    });

    if (!medico) {
      return res.status(403).json({
        message: "Perfil de médico não encontrado."
      });
    }

    const dia = await DiasBloqueados.findByPk(id_dias_bloqueados);

    if (!dia) {
      return res.status(404).json({
        message: "Bloqueio não encontrado."
      });
    }

    //só desbloqueia o próprio dia
    if (dia.id_medicos !== medico.id_medicos) {
      return res.status(403).json({
        message: "Sem permissão para remover este bloqueio."
      });
    }

    await dia.destroy();

    res.json({ message: "Dia desbloqueado com sucesso." });

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Erro ao desbloquear dia." });
  }
};