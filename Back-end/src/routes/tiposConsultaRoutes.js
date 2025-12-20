const express = require("express");
const router = express.Router();
const controller = require("../controllers/tiposConsultaController");

router.get("/", controller.listarTiposConsulta);

module.exports = router;
