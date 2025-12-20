const express = require('express');
const router = express.Router();
const tipoNotificacoesController = require('../controllers/tipoNotificacoesController');

router.get('/', tipoNotificacoesController.listarTiposNotificacoes);

module.exports = router;
