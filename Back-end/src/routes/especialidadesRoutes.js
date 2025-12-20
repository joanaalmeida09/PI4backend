const express = require("express");
const router = express.Router();
const especialidadesController = require("../controllers/especialidadesController");

router.get("/", especialidadesController.listarEspecialidades);

module.exports = router;
