const Especialidades = require("../models/Especialidades");

exports.listarEspecialidades = async (req, res) => {
    try {
        const especialidades = await Especialidades.findAll({
            order: [["id_especialidades", "ASC"]],
        });

        return res.json(especialidades);
    } catch (error) {
        console.error(error);
        return res.status(500).json({
            message: "Erro ao listar especialidades.",
        });
    }
};

