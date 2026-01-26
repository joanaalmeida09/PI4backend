const express = require('express');
const router = express.Router();

const { autenticarToken } = require('../middlewares/auth');
const role = require('../middlewares/role');
const { upload } = require('../middlewares/uploadMiddleware');
const consentimentosController = require('../controllers/consentimentosController');

// Listar todos os consentimentos (gestor)
router.get('/', autenticarToken, role(2), consentimentosController.listarConsentimentos);

// Criar consentimento para um paciente
router.post('/:id_perfis', autenticarToken, consentimentosController.criarConsentimento);

// Assinar consentimento (via email link)
router.put('/:id_perfis/assinar', consentimentosController.assinarConsentimento);

// Download do modelo de consentimento
router.get('/modelo', autenticarToken, consentimentosController.downloadModelo);

// Carregar ficheiro assinado (Backoffice)
router.put('/:id_perfis/upload', autenticarToken, upload.single('ficheiro'), consentimentosController.carregarFicheiroAssinado);

// Ver documento assinado
router.get('/:id_perfis/documento', autenticarToken, consentimentosController.verDocumento);

// Upload de ficheiro assinado
router.put('/:id_perfis/upload', autenticarToken, upload.single('ficheiro'), consentimentosController.uploadFicheiro);

module.exports = router;
