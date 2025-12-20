const express = require("express");
const router = express.Router();
const controller = require("../controllers/historicosMedicosController");
const auth = require("../middlewares/auth");

router.get("/:id_perfis", auth, controller.obterHistoricoMedico);
router.post("/:id_perfis", auth, controller.criarOuAtualizarHistoricoMedico);

module.exports = router;
