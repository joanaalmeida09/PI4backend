const express = require('express');
const router = express.Router();
const tipoMarcacaoController = require('../controllers/tipoMarcacaoController');
const { autenticarToken } = require('../middlewares/auth');

// GET /tipo-marcacao
router.get('/', autenticarToken, tipoMarcacaoController.listarTiposMarcacao);

module.exports = router;
