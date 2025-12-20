const express = require('express');
const router = express.Router();

const auth = require('../middlewares/auth');
const role = require('../middlewares/role');
const dependentesController = require('../controllers/dependentesController');

router.get('/:id_perfil', auth, role(2), dependentesController.listarDependentes);
router.post('/criar', auth, role(2), dependentesController.criarDependente);
router.put('/:id_perfis', auth, role(2), dependentesController.editarDependente);

module.exports = router;
