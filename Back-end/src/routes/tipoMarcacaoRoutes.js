const express = require('express');
const router = express.Router();
const tipoMarcacaoController = require('../controllers/tipoMarcacaoController');
const auth = require('../middlewares/auth');

// GET /tipo-marcacao
router.get('/', auth, tipoMarcacaoController.listarTiposMarcacao);

module.exports = router;
