const express = require("express");
const router = express.Router();
const controller = require("../controllers/planosTratamentoController");
const { autenticarToken } = require("../middlewares/auth");
const { upload } = require("../middlewares/uploadMiddleware");

// Criar plano (para um paciente específico)
router.post("/:id_perfis", autenticarToken, upload.single("ficheiro_url"), controller.criarPlano);

// Listar planos do médico logado
router.get("/medico", autenticarToken, controller.listarPlanosMedico);

// Listar planos de um paciente
router.get("/paciente/:id_perfis", autenticarToken, controller.listarPlanosPaciente);

// Download de plano
router.get("/download/:id_planos_tratamento", autenticarToken, controller.downloadPlano);

// Obter plano específico
router.get("/:id_planos_tratamento", autenticarToken, controller.obterPlano);

// Atualizar plano
router.put("/:id_planos_tratamento", autenticarToken, upload.single("ficheiro_url"), controller.atualizarPlano);

// Eliminar plano
router.delete("/:id_planos_tratamento", autenticarToken, controller.eliminarPlano);

module.exports = router;
