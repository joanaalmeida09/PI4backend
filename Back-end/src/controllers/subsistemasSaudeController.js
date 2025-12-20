const SubsistemasSaude = require("../models/SubsistemasSaude");

exports.listarSubsistemasSaude = async (req, res) => {
    try {
        const subsistemas = await SubsistemasSaude.findAll({
            order: [["id_subsistemas_saude", "ASC"]],
        });

        return res.json(subsistemas);
    } catch (error) {
        console.error(error);
        return res.status(500).json({
            message: "Erro ao listar subsistemas de saúde.",
        });
    }
};
