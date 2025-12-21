const express = require('express');
const router = express.Router();
const medicosController = require('../controllers/medicosController');
const auth = require('../middlewares/auth');
const role = require('../middlewares/role');

router.get('/', auth, medicosController.listarMedicos);
router.post('/', auth, role(2), medicosController.criarMedico);


module.exports = router;
