const express = require('express');
const router = express.Router();
const auth = require('../middlewares/auth');
const role = require('../middlewares/role');
const notificacoesController = require('../controllers/notificacoesController');

router.get('/gestor', auth, role(2), notificacoesController.listarNotificacoesGestor);
router.get('/paciente', auth, role(1), notificacoesController.listarNotificacoesPaciente);

module.exports = router;
