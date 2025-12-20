const EstadosCivis = require("../models/EstadoCivil");

exports.listarEstadosCivis = async (req, res) => {
    try {
        const estados = await EstadosCivis.findAll({
            order: [["id_estados_civis", "ASC"]],
        });

        return res.json(estados);
    } catch (error) {
        console.error(error);
        return res.status(500).json({
            message: "Erro ao listar estados civis.",
        });
    }
};

