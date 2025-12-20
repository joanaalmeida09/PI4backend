const express = require("express");
const router = express.Router();
const controller = require("../controllers/habitosEstiloVidaController");
const auth = require("../middlewares/auth");

router.get("/:id_perfis", auth, controller.obterHabitos);
router.post("/:id_perfis", auth, controller.criarOuAtualizarHabitos);

module.exports = router;
