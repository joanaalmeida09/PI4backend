const express = require("express");
const router = express.Router();

router.use("/auth", require("./authRoutes"));
router.use("/consultas", require("./consultasRoutes"));
router.use("/notificacoes", require("./notificacoesRoutes"));
router.use("/pacientes", require("./pacientesRoutes"));
router.use("/email", require("./emailRoutes"));
router.use("/generos", require("./generosRoutes"));
router.use("/especialidades", require("./especialidadesRoutes"));
router.use("/subsistemas-saude", require("./subsistemasSaudeRoutes"));
router.use("/estados-civis", require("./estadosCivisRoutes"));
router.use("/tipos-consulta", require("./tiposConsultaRoutes"));
router.use('/tipos-documentos', require('./tiposDocumentosRoutes'));
router.use('/tipos-notificacoes', require('./tipoNotificacoesRoutes'));
router.use("/historico-dentario", require("./historicosDentarioRoutes"));
router.use("/historico-medico", require("./historicosMedicosRoutes"));
router.use("/habitos", require("./habitosEstiloVidaRoutes"));
router.use('/dependentes', require('./dependentesRoutes'));
router.use('/medicos', require('./medicosRoutes'));


router.get("/", (req, res) => {
    res.json({ message: "API da Clínica pronta" });
});

module.exports = router;
