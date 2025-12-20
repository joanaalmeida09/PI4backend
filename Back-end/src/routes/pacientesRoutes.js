const express = require("express");
const router = express.Router();

const auth = require("../middlewares/auth");
const role = require("../middlewares/role");

const pacientesController = require("../controllers/pacientesController");

router.post("/criar", auth, role(2), pacientesController.criarPaciente);
router.put('/:id_perfis/notas', auth, role(2), pacientesController.atualizarNotas);

module.exports = router;
