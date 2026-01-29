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
        const id_utilizadores = req.user.id_utilizadores;

        const notificacoes = await Notificacoes.findAll({
            where: { id_utilizadores: id_utilizadores },
            order: [['id_notificacoes', 'DESC']]
        });

        res.json({ notificacoes });

    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Erro ao listar notificações." });
    }
};

exports.marcarComoLida = async (req, res) => {
    try {
        const { id_notificacoes } = req.params;

        const notificacao = await Notificacoes.findByPk(id_notificacoes);
        if (!notificacao) {
            return res.status(404).json({ message: "Notificação não encontrada." });
        }

        await notificacao.update({ lida: true });

        res.json({ message: "Notificação marcada como lida." });

    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Erro ao marcar notificação como lida." });
    }
};

exports.marcarTodasComoLidas = async (req, res) => {
    try {
        const id_utilizadores = req.user.id_utilizadores;

        await Notificacoes.update(
            { lida: true },
            { where: { id_utilizadores, lida: false } }
        );

        res.json({ message: "Todas as notificações foram marcadas como lidas." });

    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Erro ao marcar notificações como lidas." });
    }
};