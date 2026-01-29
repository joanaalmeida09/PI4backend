const express = require('express');
const router = express.Router();
const { autenticarToken } = require('../middlewares/auth');
const role = require('../middlewares/role');
const notificacoesController = require('../controllers/notificacoesController');

router.get('/gestor', autenticarToken, role(2), notificacoesController.listarNotificacoesGestor);
router.get('/paciente', autenticarToken, role(1), notificacoesController.listarNotificacoesPaciente);
router.put('/:id_notificacoes/lida', autenticarToken, notificacoesController.marcarComoLida);
router.put('/marcar-todas-lidas', autenticarToken, notificacoesController.marcarTodasComoLidas);

module.exports = router;
