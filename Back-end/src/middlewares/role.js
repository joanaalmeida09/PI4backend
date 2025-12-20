module.exports = function(requiredRole) {
    return function (req, res, next) {
        if (!req.user) {
            return res.status(401).json({ message: "Não autenticado." });
        }

        if (req.user.id_tipo_utilizadores !== requiredRole) {
            return res.status(403).json({ message: "Acesso negado." });
        }

        next();
    };
};
