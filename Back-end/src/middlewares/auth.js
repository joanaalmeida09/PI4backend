const jwt = require("jsonwebtoken");
const jwtSecret = process.env.JWT_SECRET;

exports.autenticarToken = (req, res, next) => {
    const header = req.headers.authorization;

    if (!header) {
        return res.status(401).json({ message: "Token em falta." });
    }

    const token = header.split(" ")[1];

    jwt.verify(token, jwtSecret, (err, user) => {
        if (err) {
            return res.status(403).json({ message: "Token inválido." });
        }

        req.user = user;
        next();
    });
};

module.exports = exports.autenticarToken;