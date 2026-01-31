const express = require("express");
const router = express.Router();

const { autenticarToken } = require("../middlewares/auth");
const role = require("../middlewares/role");
const { upload } = require("../middlewares/uploadMiddleware");

const pacientesController = require("../controllers/pacientesController");

router.get('/', autenticarToken, role(2), pacientesController.listarTodosPacientes);
router.get('/pesquisar', autenticarToken, role(2), pacientesController.pesquisarPacientes);
router.get('/meu-perfil', autenticarToken, pacientesController.obterMeuPerfil);
router.get('/:id_perfis', autenticarToken, role(2), pacientesController.obterPaciente);
router.post("/criar", autenticarToken, role(2), pacientesController.criarPaciente);

router.post('/:id_perfis/historico-dentario', autenticarToken, role(2), pacientesController.adicionarHistoricoDentario);
router.post('/:id_perfis/plano-tratamento', autenticarToken, role(2), upload.any(), pacientesController.adicionarPlanoTratamento);
router.post('/:id_perfis/historico-medico', autenticarToken, role(2), pacientesController.adicionarHistoricoMedico);
router.post('/:id_perfis/exames-clinicos', autenticarToken, role(2), upload.any(), pacientesController.adicionarExamesClinicos);
router.post('/:id_perfis/habitos', autenticarToken, role(2), pacientesController.adicionarHabitos);

router.put('/:id_perfis/notas', autenticarToken, role(2), pacientesController.atualizarNotas);
router.put('/:id_perfis', autenticarToken, role(2), pacientesController.editarPerfilCompleto);
router.delete('/:id_perfis', autenticarToken, role(2), pacientesController.removerPaciente);

module.exports = router;
