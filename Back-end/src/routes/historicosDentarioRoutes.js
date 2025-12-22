const express = require("express");
const router = express.Router();
const controller = require("../controllers/historicosDentarioController");
const { autenticarToken } = require("../middlewares/auth");
const { upload } = require("../middlewares/uploadMiddleware");

router.get("/:id_perfis", autenticarToken, controller.obterHistoricoDentario);
router.post("/:id_perfis", autenticarToken, upload.single("ficheiro_consentimento"), controller.criarOuAtualizarHistoricoDentario);

module.exports = router;
