const Notificacoes = require('../models/Notificacoes');

exports.listarNotificacoesGestor = async (req, res) => {
    try {
        if (req.user.id_tipo_utilizadores !== 2) {
            return res.status(403).json({ message: "Acesso proibido. Apenas gestores podem ver isto." });
        }

        const notificacoes = await Notificacoes.findAll({
            where: { id_utilizadores: req.user.id_utilizadores },
            order: [['id_notificacoes', 'DESC']]
        });

        res.json({ notificacoes });

    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Erro ao listar notificações." });
    }
};


exports.listarNotificacoesPaciente = async (req, res) => {
    try {
        const id_perfil = req.user.id_perfis;

        const notificacoes = await Notificacoes.findAll({
            where: { id_perfis: id_perfil },
            order: [['id_notificacoes', 'DESC']]
        });

        res.json({ notificacoes });

    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Erro ao listar notificações." });
    }
};