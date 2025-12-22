const express = require('express');
const router = express.Router();
const { autenticarToken } = require('../middlewares/auth');
const role = require('../middlewares/role');
const notificacoesController = require('../controllers/notificacoesController');

router.get('/gestor', autenticarToken, role(2), notificacoesController.listarNotificacoesGestor);
router.get('/paciente', autenticarToken, role(1), notificacoesController.listarNotificacoesPaciente);

module.exports = router;
