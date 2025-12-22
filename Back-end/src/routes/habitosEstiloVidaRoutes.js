const express = require("express");
const router = express.Router();
const controller = require("../controllers/habitosEstiloVidaController");
const { autenticarToken } = require("../middlewares/auth");

router.get("/:id_perfis", autenticarToken, controller.obterHabitos);
router.post("/:id_perfis", autenticarToken, controller.criarOuAtualizarHabitos);

module.exports = router;
