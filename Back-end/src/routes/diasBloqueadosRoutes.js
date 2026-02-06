const express = require("express");
const router = express.Router();
const diasBloqueadosController = require("../controllers/diasBloqueadosController");
const { autenticarToken } = require("../middlewares/auth");

// bloquear dia (só médicos/gestores autenticados)
router.post(
  "/",
  autenticarToken,
  diasBloqueadosController.bloquearDia
);

// listar dias bloqueados (PÚBLICO - para pacientes verem quando clínica está fechada)
router.get(
  "/",
  diasBloqueadosController.listarDiasBloqueadosPublico
);

// listar dias bloqueados do médico logado (autenticado)
router.get(
  "/medico",
  autenticarToken,
  diasBloqueadosController.listarDiasBloqueadosMedico
);

// remover bloqueio (só médicos/gestores autenticados)
router.delete(
  "/:id_dias_bloqueados",
  autenticarToken,
  diasBloqueadosController.removerBloqueio
);

module.exports = router;