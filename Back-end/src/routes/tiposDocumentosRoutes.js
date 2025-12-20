const express = require('express');
const router = express.Router();
const tiposDocumentosController = require('../controllers/tiposDocumentosController');

router.get('/', tiposDocumentosController.listarTiposDocumentos);

module.exports = router;
