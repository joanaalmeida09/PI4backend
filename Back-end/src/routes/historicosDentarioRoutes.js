const express = require("express");
const router = express.Router();
const controller = require("../controllers/historicosDentarioController");
const auth = require("../middlewares/auth");

router.get("/:id_perfis", auth, controller.obterHistoricoDentario);
router.post("/:id_perfis", auth, controller.criarOuAtualizarHistoricoDentario);

module.exports = router;
