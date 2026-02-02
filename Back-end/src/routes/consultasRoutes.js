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

// Gestor vê consultas de um paciente específico
router.get('/paciente/:id_perfis', autenticarToken, role(2), consultasController.listarConsultasPorPacienteGestor);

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

// Listar documentos do paciente (todas as consultas)
// Permite gestor (role 2) E o próprio paciente (role 1)
router.get(
  '/paciente/:id_perfis/documentos',
  autenticarToken,
  documentosController.listarDocumentosPorPaciente
);

// Download de documento
router.get(
  '/download-documento/:id_documentos',
  autenticarToken,
  documentosController.downloadDocumento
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

router.delete(
  '/:id_consultas',
  autenticarToken,
  role(2),
  consultasController.desmarcarConsulta
);

router.get("/:id_consultas", autenticarToken, consultasController.verConsultaDetalhes);


module.exports = router;
