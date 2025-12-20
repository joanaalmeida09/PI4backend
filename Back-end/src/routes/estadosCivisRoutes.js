const express = require("express");
const router = express.Router();
const estadosCivisController = require("../controllers/estadosCivisController");

router.get("/", estadosCivisController.listarEstadosCivis);

module.exports = router;
