const express = require("express");
const router = express.Router();
const agendaController = require("../controllers/agendaController");
const auth = require("../middlewares/auth");

router.get("/mensal", auth, agendaController.agendaMensal);
router.get("/semanal", auth, agendaController.agendaSemanal);
router.get("/dia", auth, agendaController.consultasPorDia);
router.get("/bloqueado", auth, agendaController.diaBloqueado);
router.get("/horarios-pontuais", auth, agendaController.horariosPontuaisPorDia);

module.exports = router;
