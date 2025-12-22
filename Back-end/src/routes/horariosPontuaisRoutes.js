const express = require("express");
const router = express.Router();

const { autenticarToken } = require("../middlewares/auth");
const horariosPontuaisController = require(
  "../controllers/horariosPontuaisController"
);

// criar horário pontual
router.post(
  "/",
  autenticarToken,
  horariosPontuaisController.criarHorarioPontual
);

// listar horários pontuais por médico
router.get(
  "/medico/:id_medicos",
  autenticarToken,
  horariosPontuaisController.listarHorariosPontuais
);

// remover horário pontual
router.delete(
  "/:id_horarios_pontuais",
  autenticarToken,
  horariosPontuaisController.removerHorarioPontual
);

module.exports = router;
