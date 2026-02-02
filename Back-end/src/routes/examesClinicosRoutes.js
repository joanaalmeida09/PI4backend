const express = require("express");
const router = express.Router();
const controller = require("../controllers/examesClinicosController");
const { autenticarToken } = require("../middlewares/auth");
const { upload } = require("../middlewares/uploadMiddleware");

// Upload de exame (para um paciente específico)
router.post("/:id_perfis", autenticarToken, upload.single("ficheiro"), controller.uploadExame);

// Listar exames de um paciente
router.get("/:id_perfis", autenticarToken, controller.listarExamesPaciente);

// Download de exame
router.get("/download/:id_exames_clinicos", autenticarToken, controller.downloadExame);

// Obter exame específico
router.get("/exame/:id_exames_clinicos", autenticarToken, controller.obterExame);

// Eliminar exame
router.delete("/exame/:id_exames_clinicos", autenticarToken, controller.eliminarExame);

module.exports = router;
