const express = require("express");
const router = express.Router();
const agendaController = require("../controllers/agendaController");
const { autenticarToken } = require("../middlewares/auth");

router.get("/mensal", autenticarToken, agendaController.agendaMensal);
router.get("/semanal", autenticarToken, agendaController.agendaSemanal);
router.get("/dia", autenticarToken, agendaController.consultasPorDia);
router.get("/bloqueado", autenticarToken, agendaController.diaBloqueado);
router.get("/horarios-pontuais", autenticarToken, agendaController.horariosPontuaisPorDia);

module.exports = router;
