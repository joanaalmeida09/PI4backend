const express = require("express");
const router = express.Router();
const controller = require("../controllers/historicosMedicosController");
const { autenticarToken } = require("../middlewares/auth");

router.get("/:id_perfis", autenticarToken, controller.obterHistoricoMedico);
router.post("/:id_perfis", autenticarToken, controller.criarOuAtualizarHistoricoMedico);

module.exports = router;
