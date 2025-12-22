const express = require("express");
const router = express.Router();

const { autenticarToken } = require("../middlewares/auth");
const role = require("../middlewares/role");

const pacientesController = require("../controllers/pacientesController");

router.get('/', autenticarToken, role(2), pacientesController.listarTodosPacientes);
router.post("/criar", autenticarToken, role(2), pacientesController.criarPaciente);
router.put('/:id_perfis/notas', autenticarToken, role(2), pacientesController.atualizarNotas);
router.put('/:id_perfis', autenticarToken, role(2), pacientesController.editarPerfilCompleto);
router.get('/pesquisar', autenticarToken, role(2), pacientesController.pesquisarPacientes);

module.exports = router;
