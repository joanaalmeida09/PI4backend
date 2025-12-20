const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const Utilizadores = require('../models/Utilizadores');
const Perfis = require('../models/Perfis'); 

const jwtSecret = process.env.JWT_SECRET;

// ---------------- LOGIN ----------------
exports.login = async (req, res) => {
    try {
        const { email, palavra_passe } = req.body;

        if (!email || !palavra_passe) {
            return res.status(400).json({ message: "Email e palavra-passe obrigatórios." });
        }

        const utilizador = await Utilizadores.findOne({ where: { email } });

        if (!utilizador) {
            return res.status(401).json({ message: "Credenciais inválidas." });
        }

        const match = await bcrypt.compare(palavra_passe, utilizador.palavra_passe);
        if (!match) {
            return res.status(401).json({ message: "Credenciais inválidas." });
        }

        // 🔍 Só tenta buscar perfil se o utilizador for PACIENTE (tipo 1)
        let perfil = null;

        if (utilizador.id_tipo_utilizadores === 1) {
            perfil = await Perfis.findOne({
                where: { id_utilizadores: utilizador.id_utilizadores }
            });

            if (!perfil) {
                return res.status(500).json({ message: "Erro: paciente sem perfil associado." });
            }
        }

        // Gerar payload JWT
        const payload = {
            id_utilizadores: utilizador.id_utilizadores,
            id_tipo_utilizadores: utilizador.id_tipo_utilizadores,
            id_perfis: perfil ? perfil.id_perfis : null   // gestor fica null e não dá erro
        };

        const token = jwt.sign(payload, jwtSecret, { expiresIn: "1d" });

        return res.json({
            message: "Login efetuado com sucesso.",
            token,
            user: payload
        });

    } catch (err) {
        console.error(err);
        res.status(500).json({ message: "Erro no servidor." });
    }
};
// ---------------- REGISTER ----------------
exports.register = async (req, res) => {
    try {
        const { email, palavra_passe, id_tipo_utilizadores } = req.body;

        if (!email || !palavra_passe) {
            return res.status(400).json({
                message: "Email e palavra-passe são obrigatórios."
            });
        }

        const existing = await Utilizadores.findOne({ where: { email } });
        if (existing) {
            return res.status(409).json({
                message: "Já existe uma conta com este email."
            });
        }

        const hashedPassword = await bcrypt.hash(palavra_passe, 10);

        // 1. Criar o utilizador
        const user = await Utilizadores.create({
            email,
            palavra_passe: hashedPassword,
            id_tipo_utilizadores,
            id_perfis: null               
        });

        // 2. Só cria perfil se for PACIENTE (tipo = 1)
        let perfil = null;

        if (user.id_tipo_utilizadores === 1) {
            perfil = await Perfis.create({
                id_utilizadores: user.id_utilizadores,
                ativo: true
            });

            await user.update({
                id_perfis: perfil.id_perfis
            });
        }

        res.status(201).json({
            message: "Conta criada com sucesso!",
            user: {
                id: user.id_utilizadores,
                email: user.email,
                tipo: user.id_tipo_utilizadores,
                id_perfis: user.id_perfis
            }
        });

    } catch (err) {
        console.error(err);
        res.status(500).json({ message: "Erro no servidor." });
    }
};
