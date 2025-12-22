const express = require('express');
const router = express.Router();

const { autenticarToken } = require('../middlewares/auth');
const role = require('../middlewares/role');

const consultasController = require('../controllers/consultasController');
const Medicos = require('../models/Medicos');
const documentosController = require('../controllers/documentosController');
const { upload } = require('../middlewares/uploadMiddleware');


// Paciente vê as SUAS consultas
router.get('/paciente', autenticarToken, role(1), consultasController.listarConsultasPaciente);

// Gestor vê tudo
router.get('/todas', autenticarToken, role(2), consultasController.listarTodasConsultas);

// Gestor cria / edita / cancela
router.post('/criar', autenticarToken, role(2), consultasController.criarConsulta);
router.put('/editar/:id_consultas', autenticarToken, role(2), consultasController.editarConsulta);
router.put('/cancelar/:id_consultas', autenticarToken, role(2), consultasController.cancelarConsulta);

// Gestor vê consultas por médico
router.get('/medico/:id_medicos', autenticarToken, role(2), consultasController.listarConsultasPorMedico);

// Emitir declaração 
router.post(
  '/:id_consultas/declaracoes',
  autenticarToken,
  role(2),
  upload.single('ficheiro'),
  documentosController.criarDeclaracao
);

// Listar documentos da consulta
router.get(
  '/:id_consultas/documentos',
  autenticarToken,
  role(1),
  documentosController.listarDocumentosPorConsulta
);
router.put(
  '/documentos/:id_documentos',
  autenticarToken,
  role(2),
  upload.single('ficheiro'),
  documentosController.atualizarDocumento
);

router.delete(
  '/documentos/:id_documentos',
  autenticarToken,
  role(2),
  documentosController.apagarDocumento
);

router.get("/:id_consultas", autenticarToken, consultasController.verConsultaDetalhes);


module.exports = router;
