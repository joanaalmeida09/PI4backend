const express = require("express");
const router = express.Router();
const diasBloqueadosController = require("../controllers/diasBloqueadosController");
const { autenticarToken } = require("../middlewares/auth");

// bloquear dia
router.post(
  "/",
  autenticarToken,
  diasBloqueadosController.bloquearDia
);

// listar dias bloqueados do médico logado
router.get(
  "/",
  autenticarToken,
  diasBloqueadosController.listarDiasBloqueadosMedico
);

// remover bloqueio
router.delete(
  "/:id_dias_bloqueados",
  autenticarToken,
  diasBloqueadosController.removerBloqueio
);

module.exports = router;
