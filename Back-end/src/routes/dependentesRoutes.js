const express = require('express');
const router = express.Router();

const { autenticarToken } = require('../middlewares/auth');
const role = require('../middlewares/role');
const dependentesController = require('../controllers/dependentesController');

// Listar tipos de parentesco
router.get('/tipos-parentesco', autenticarToken, dependentesController.listarTiposParentesco);

// Listar dependentes de um paciente
router.get('/:id_perfis', autenticarToken, dependentesController.listarDependentes);

// Criar dependente
router.post('/:id_perfis/criar', autenticarToken, dependentesController.criarDependente);

// Obter perfil do dependente
router.get('/perfil/:id_dependentes', autenticarToken, dependentesController.obterDependente);

// Eliminar dependente
router.delete('/:id_dependentes', autenticarToken, dependentesController.eliminarDependente);

// Atualizar dependente
router.put('/dependente/:id_perfis', autenticarToken, dependentesController.atualizarDependente);

module.exports = router;
