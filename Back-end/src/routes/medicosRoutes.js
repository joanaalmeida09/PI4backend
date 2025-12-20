const express = require('express');
const router = express.Router();
const medicosController = require('../controllers/medicosController');
const auth = require('../middlewares/auth');

router.get('/', auth, medicosController.listarMedicos);

module.exports = router;
