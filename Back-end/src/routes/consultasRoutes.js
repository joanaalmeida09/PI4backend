const express = require('express');
const router = express.Router();

const auth = require('../middlewares/auth');
const role = require('../middlewares/role');

const consultasController = require('../controllers/consultasController');
const Medicos = require('../models/Medicos');
const documentosController = require('../controllers/documentosController');
const { upload } = require('../middlewares/uploadMiddleware');


// Paciente vê as SUAS consultas
router.get('/paciente', auth, role(1), consultasController.listarConsultasPaciente);

// Gestor vê tudo
router.get('/todas', auth, role(2), consultasController.listarTodasConsultas);

// Gestor cria / edita / cancela
router.post('/criar', auth, role(2), consultasController.criarConsulta);
router.put('/editar/:id_consultas', auth, role(2), consultasController.editarConsulta);
router.delete('/cancelar/:id_consultas', auth, role(2), consultasController.cancelarConsulta);

// Gestor vê consultas por médico
router.get('/medico/:id_medicos', auth, role(2), consultasController.listarConsultasPorMedico);

// Emitir declaração 
router.post(
  '/:id_consultas/declaracoes', auth, role(2),documentosController.criarDeclaracao);

// Listar documentos da consulta
router.get(
  '/:id_consultas/documentos',
  auth,
  role(1), // ou role([1,2]) se quiseres ambos
  documentosController.listarDocumentosPorConsulta
);
router.post(
  '/:id_consultas/declaracoes',
  auth,
  role(2),
  upload.single('ficheiro'),
  documentosController.criarDeclaracao
);
router.get(
  '/:id_consultas/documentos',
  auth,
  role(1),
  documentosController.listarDocumentosPorConsulta
);
router.put(
  '/documentos/:id_documentos',
  auth,
  role(2),
  upload.single('ficheiro'),
  documentosController.atualizarDocumento
);

router.delete(
  '/documentos/:id_documentos',
  auth,
  role(2),
  documentosController.apagarDocumento
);

router.get("/:id_consultas", auth, consultasController.verConsultaDetalhes);


module.exports = router;
