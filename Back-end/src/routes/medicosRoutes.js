const express = require('express');
const router = express.Router();
const medicosController = require('../controllers/medicosController');
const { autenticarToken } = require('../middlewares/auth');
const role = require('../middlewares/role');

router.get('/', autenticarToken, medicosController.listarMedicos);
router.post('/', autenticarToken, role(2), medicosController.criarMedico);


module.exports = router;
