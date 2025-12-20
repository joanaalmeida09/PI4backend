const express = require("express");
const router = express.Router();
const subsistemasSaudeController = require("../controllers/subsistemasSaudeController");

router.get("/", subsistemasSaudeController.listarSubsistemasSaude);

module.exports = router;
