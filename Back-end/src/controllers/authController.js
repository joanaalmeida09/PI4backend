const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const Utilizadores = require('../models/Utilizadores');
const Perfis = require('../models/Perfis');
const Consentimentos = require('../models/Consentimentos');
const { sendMail } = require('./controllerEmail');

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

            if (perfil.ativo === false) {
                return res.status(403).json({ message: "Conta inativa. Contacte o administrador." });
            }
        }

        // Gerar payload JWT
        const payload = {
            id_utilizadores: utilizador.id_utilizadores,
            id_tipo_utilizadores: utilizador.id_tipo_utilizadores,
            id_perfis: perfil ? perfil.id_perfis : null   // gestor fica null e não dá erro
        };

        const token = jwt.sign(payload, jwtSecret, { expiresIn: "1d" });

        // Verificar estado do consentimento para pacientes
        let consentimento_estado = null;
        if (utilizador.id_tipo_utilizadores === 1 && perfil) {
            const consentimento = await Consentimentos.findOne({
                where: { id_perfis: perfil.id_perfis }
            });
            consentimento_estado = consentimento ? consentimento.estado : null;
        }

        return res.json({
            message: "Login efetuado com sucesso.",
            token,
            user: {
                ...payload,
                email: utilizador.email,
                nome_completo: perfil ? perfil.nome_completo : null
            },
            consentimento_estado: consentimento_estado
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

// -------- RECUPERAÇÃO DE PASSWORD --------

/**
 * PEDIR RESET DE PASSWORD
 * POST /auth/forgot-password
 * Body: { email }
 */
exports.forgotPassword = async (req, res) => {
    try {
        const { email } = req.body;

        if (!email) {
            return res.status(400).json({ message: "Email é obrigatório." });
        }

        const utilizador = await Utilizadores.findOne({ where: { email } });
        if (!utilizador) {
            // Por segurança, não diz que o email não existe
            return res.status(200).json({ 
                message: "Se o email existe, receberá um código de recuperação." 
            });
        }

        // Gerar código de 5 dígitos
        const codigoReset = Math.floor(10000 + Math.random() * 90000).toString();
        console.log(`DEBUG: Código de reset para ${email}: ${codigoReset}`);
        
        // Guardar código e expiry (válido por 15 minutos)
        const expiryTime = new Date(Date.now() + 15 * 60 * 1000);
        
        await utilizador.update({
            reset_code: codigoReset,
            reset_expires: expiryTime
        });

        // Enviar email com código
        const corpoEmail = `
            <h2>Recuperação de Palavra-Passe</h2>
            <p>Recebeu este email porque solicitou uma recuperação de palavra-passe.</p>
            <p><strong>Código de Recuperação (válido por 15 minutos):</strong></p>
            <h1 style="letter-spacing: 5px; color: #8B7355;">${codigoReset}</h1>
            <p>Introduza este código na aplicação para continuar.</p>
            <p style="font-size: 12px; color: #999;">Se não solicitou isto, ignore este email.</p>
        `;

        await sendMail({
            to: email,
            subject: "Código de Recuperação - Clinimolelos",
            body: corpoEmail
        });

        return res.status(200).json({ 
            message: "Código de recuperação enviado por email." 
        });

    } catch (error) {
        console.error(error);
        return res.status(500).json({ message: "Erro ao processar recuperação." });
    }
};

/**
 * VERIFICAR CÓDIGO DE RESET
 * POST /auth/verify-reset-code
 * Body: { email, codigo }
 */
exports.verifyResetCode = async (req, res) => {
    try {
        const { email, codigo } = req.body;

        if (!email || !codigo) {
            return res.status(400).json({ message: "Email e código obrigatórios." });
        }

        const utilizador = await Utilizadores.findOne({ where: { email } });
        
        if (!utilizador) {
            return res.status(401).json({ message: "Utilizador não encontrado." });
        }

        if (!utilizador.reset_code || utilizador.reset_code !== codigo.toString()) {
            return res.status(401).json({ message: "Código inválido." });
        }

        if (new Date() > utilizador.reset_expires) {
            return res.status(401).json({ message: "Código expirado." });
        }

        return res.status(200).json({ 
            message: "Código verificado com sucesso.",
            email: email
        });

    } catch (error) {
        console.error(error);
        return res.status(500).json({ message: "Erro ao verificar código." });
    }
};

/**
 * RESETAR PASSWORD
 * POST /auth/reset-password
 * Body: { email, codigo, nova_palavra_passe }
 */
exports.resetPassword = async (req, res) => {
    try {
        const { email, codigo, nova_palavra_passe } = req.body;

        if (!email || !codigo || !nova_palavra_passe) {
            return res.status(400).json({ message: "Todos os campos são obrigatórios." });
        }

        const utilizador = await Utilizadores.findOne({ where: { email } });
        
        if (!utilizador) {
            return res.status(401).json({ message: "Utilizador não encontrado." });
        }

        if (!utilizador.reset_code || utilizador.reset_code !== codigo.toString()) {
            return res.status(401).json({ message: "Código inválido." });
        }

        if (new Date() > utilizador.reset_expires) {
            return res.status(401).json({ message: "Código expirado." });
        }

        // Verificar se a nova password é igual à antiga
        const isSamePassword = await bcrypt.compare(nova_palavra_passe, utilizador.palavra_passe);
        if (isSamePassword) {
            return res.status(400).json({ message: "A nova palavra-passe não pode ser igual à atual." });
        }

        // Hash da nova password
        const passwordHash = await bcrypt.hash(nova_palavra_passe, 10);

        // Atualizar password e limpar código
        await utilizador.update({
            palavra_passe: passwordHash,
            reset_code: null,
            reset_expires: null
        });

        return res.status(200).json({ 
            message: "Palavra-passe alterada com sucesso. Pode fazer login.",
            email: email
        });

    } catch (error) {
        console.error(error);
        return res.status(500).json({ message: "Erro ao resetar palavra-passe." });
    }
};

/**
 * ALTERAR PASSWORD (AUTENTICADO)
 * POST /auth/change-password
 * Body: { palavra_passe_atual, nova_palavra_passe }
 * Headers: Authorization: Bearer <token>
 */
exports.changePassword = async (req, res) => {
    try {
        const { palavra_passe_atual, nova_palavra_passe } = req.body;
        const id_utilizadores = req.user.id_utilizadores; // Vem do middleware de autenticação

        if (!palavra_passe_atual || !nova_palavra_passe) {
            return res.status(400).json({ message: "Palavra-passe atual e nova palavra-passe são obrigatórias." });
        }

        if (palavra_passe_atual === nova_palavra_passe) {
            return res.status(400).json({ message: "A nova palavra-passe não pode ser igual à atual." });
        }

        const utilizador = await Utilizadores.findByPk(id_utilizadores);

        if (!utilizador) {
            return res.status(404).json({ message: "Utilizador não encontrado." });
        }

        // Verificar password atual
        const match = await bcrypt.compare(palavra_passe_atual, utilizador.palavra_passe);
        if (!match) {
            return res.status(401).json({ message: "A palavra-passe atual está incorreta." });
        }

        // Hash da nova password
        const passwordHash = await bcrypt.hash(nova_palavra_passe, 10);

        // Atualizar password
        await utilizador.update({
            palavra_passe: passwordHash
        });

        return res.status(200).json({ 
            message: "Palavra-passe alterada com sucesso." 
        });

    } catch (error) {
        console.error(error);
        return res.status(500).json({ message: "Erro ao alterar palavra-passe." });
    }
};