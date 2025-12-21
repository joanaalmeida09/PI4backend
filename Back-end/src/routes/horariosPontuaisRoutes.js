const express = require("express");
const router = express.Router();

const horariosPontuaisController = require(
  "../controllers/horariosPontuaisController"
);

// criar horário pontual
router.post(
  "/",
  horariosPontuaisController.criarHorarioPontual
);

// listar horários pontuais por médico
router.get(
  "/medico/:id_medicos",
  horariosPontuaisController.listarHorariosPontuais
);

// remover horário pontual
router.delete(
  "/:id_horarios_pontuais",
  horariosPontuaisController.removerHorarioPontual
);

module.exports = router;
