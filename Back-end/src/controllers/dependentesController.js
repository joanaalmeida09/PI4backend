const Perfis = require('../models/Perfis');
const Parentesco = require('../models/Parentesco');
const Utilizadores = require('../models/Utilizadores');
const { sendMail } = require('./controllerEmail');
const crypto = require('crypto');

/**
 * LISTAR TIPOS DE PARENTESCO
 * GET /dependentes/tipos-parentesco
 */
exports.listarTiposParentesco = async (req, res) => {
  try {
    const tipos = await Parentesco.findAll({
      order: [['id_parentesco', 'ASC']]
    });
    res.json(tipos);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Erro ao listar tipos de parentesco.' });
  }
};

/**
 * LISTAR DEPENDENTES DE UM PACIENTE
 * GET /dependentes/:id_perfis
 */
exports.listarDependentes = async (req, res) => {
  try {
    const { id_perfis } = req.params;

    const dependentes = await Perfis.findAll({
      where: {
        responsavel: id_perfis
      },
      include: [
        {
          model: Parentesco,
          attributes: ['designacao']
        },
        { model: require('../models/Genero'), attributes: ['id_generos', 'designacao'] },
        { model: require('../models/EstadoCivil'), attributes: ['id_estados_civis', 'designacao'] },
        { model: require('../models/SubsistemasSaude'), attributes: ['id_subsistemas_saude', 'designacao'] }
      ],
      order: [['nome', 'ASC']]
    });

    // Normalize returned keys so frontend (old/new) can read them
    const normalized = dependentes.map(d => {
      const dv = d.toJSON();
      return {
        ...dv,
        id_generos: dv.id_generos ?? dv.id_genero ?? null,
        id_genero: dv.id_generos ?? dv.id_genero ?? null,
        id_estados_civis: dv.id_estados_civis ?? dv.id_estado_civil ?? null,
        id_estado_civil: dv.id_estados_civis ?? dv.id_estado_civil ?? null
      };
    });

    res.json({ dependentes: normalized });

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Erro ao listar dependentes.' });
  }
};

/**
 * CRIAR DEPENDENTE
 * POST /dependentes/:id_perfis/criar
 */
exports.criarDependente = async (req, res) => {
  try {
    const { id_perfis } = req.params;
    const {
      nome,
      data_nasc,
      contacto_tel,
      // aceitar ambos os nomes para compatibilidade
      id_estados_civis: body_id_estados_civis,
      id_estado_civil: body_id_estado_civil,
      n_utente,
      id_generos: body_id_generos,
      id_genero: body_id_genero,
      profissao,
      nif,
      morada,
      cod_postal,
      id_subsistemas_saude,
      id_parentesco,
      alcunhas,
      email_responsavel
    } = req.body;

    // Normalizar valores (preferir os campos novos se existirem)
    const id_estados_civis_val = body_id_estados_civis ?? body_id_estado_civil ?? null;
    const id_generos_val = body_id_generos ?? body_id_genero ?? null;

    // Verificar se o paciente responsável existe
    const responsavel = await Perfis.findByPk(id_perfis);
    if (!responsavel) {
      return res.status(404).json({ message: 'Paciente responsável não encontrado.' });
    }

    // 1️⃣ Gerar username e password
    const username = nome.toLowerCase().replace(/\s+/g, '') + Math.random().toString(36).substr(2, 5);
    const password = crypto.randomBytes(8).toString('hex');

    // Determinar email para login (deve ser único)
    let emailLogin = email_responsavel || responsavel.email;
    
    // Verificar se o email já existe
    const emailExiste = await Utilizadores.findOne({ where: { email: emailLogin } });
    
    if (emailExiste) {
      // Se o email já existe, gerar um email único para login
      const randomId = Math.random().toString(36).substr(2, 5);
      const nomeLimpo = nome.toLowerCase().replace(/[^a-z0-9]/g, '');
      emailLogin = `${nomeLimpo}.${randomId}@clinimolelos.pt`;
    }

    // 2️⃣ Criar utilizador para o dependente
    const novoUtilizador = await Utilizadores.create({
      email: emailLogin,
      palavra_passe: password,
      id_tipo_utilizadores: 1  // Dependente é paciente (tipo 1)
    });

    // 3️⃣ Criar perfil do dependente
    const dependente = await Perfis.create({
      id_utilizadores: novoUtilizador.id_utilizadores,
      nome,
      data_nasc,
      contacto_tel,
      id_estados_civis: id_estados_civis_val,
      n_utente,
      id_generos: id_generos_val,
      profissao,
      nif,
      morada,
      cod_postal,
      id_subsistemas_saude,
      id_parentesco,
      alcunhas,
      responsavel: id_perfis,
      ativo: true
    });

    // 4️⃣ Enviar email com credenciais
    try {
      // Enviar sempre para o email de contacto (do responsável ou o fornecido)
      const emailDestino = email_responsavel || responsavel.email;
      const assunto = `Credenciais de Acesso - ${nome}`;
      const corpoEmail = `
        <h2>Bem-vindo à Clínica Dentária Clinimolelos</h2>
        <p>Foi criada uma conta para dependente <strong>${nome}</strong> associada à sua conta.</p>
        <p><strong>Credenciais de Acesso:</strong></p>
        <ul>
          <li><strong>Email de Login:</strong> ${emailLogin}</li>
          <li><strong>Palavra-passe:</strong> ${password}</li>
        </ul>
        <p>Por favor, utilize estas credenciais para fazer login na aplicação móvel.</p>
        <p><em>Nota: O email de login foi gerado automaticamente porque o email de contacto já está em uso.</em></p>
      `;

      await sendMail({
        to: emailDestino,
        subject: assunto,
        body: corpoEmail
      });
    } catch (emailError) {
      console.error('Erro ao enviar email:', emailError);
      // Não falha a criação se o email não for enviado
    }

    // Rebuscar dependente com associações para devolver ao frontend
    const DependenteFull = await Perfis.findByPk(dependente.id_perfis, {
      include: [
        { model: Parentesco, attributes: ['designacao'] },
        { model: require('../models/Genero'), attributes: ['id_generos', 'designacao'] },
        { model: require('../models/EstadoCivil'), attributes: ['id_estados_civis', 'designacao'] },
        { model: require('../models/SubsistemasSaude'), attributes: ['id_subsistemas_saude', 'designacao'] }
      ]
    });

    res.status(201).json({
      message: 'Dependente criado com sucesso. Email enviado com credenciais.',
      dependente: DependenteFull
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Erro ao criar dependente.' });
  }
};

/**
 * OBTER PERFIL DO DEPENDENTE
 * GET /dependentes/perfil/:id_dependentes
 */
exports.obterDependente = async (req, res) => {
  try {
    const { id_dependentes } = req.params;

    const dependente = await Perfis.findByPk(id_dependentes, {
      include: [
        {
          model: Parentesco,
          attributes: ['designacao']
        }
      ]
    });

    if (!dependente) {
      return res.status(404).json({ message: 'Dependente não encontrado.' });
    }

    res.json({ dependente });

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Erro ao obter dependente.' });
  }
};

/**
 * ATUALIZAR DEPENDENTE
 * PUT /dependentes/dependente/:id_perfis
 */
exports.atualizarDependente = async (req, res) => {
  try {
    const { id_perfis } = req.params;
    const {
      nome,
      data_nasc,
      contacto_tel,
      id_estados_civis: body_id_estados_civis,
      id_estado_civil: body_id_estado_civil,
      n_utente,
      id_generos: body_id_generos,
      id_genero: body_id_genero,
      profissao,
      nif,
      morada,
      cod_postal,
      id_subsistemas_saude,
      id_parentesco,
      alcunhas
    } = req.body;

    const id_estados_civis_val = body_id_estados_civis ?? body_id_estado_civil ?? null;
    const id_generos_val = body_id_generos ?? body_id_genero ?? null;

    const dependente = await Perfis.findByPk(id_perfis);
    if (!dependente) {
      return res.status(404).json({ message: 'Dependente não encontrado.' });
    }

    await dependente.update({
      nome,
      data_nasc,
      contacto_tel,
      id_estados_civis: id_estados_civis_val,
      n_utente,
      id_generos: id_generos_val,
      profissao,
      nif,
      morada,
      cod_postal,
      id_subsistemas_saude,
      id_parentesco,
      alcunhas
    });

    res.json({
      message: 'Dependente atualizado com sucesso.',
      dependente
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Erro ao atualizar dependente.' });
  }
};

/**
 * ELIMINAR DEPENDENTE
 * DELETE /dependentes/:id_dependentes
 */
exports.eliminarDependente = async (req, res) => {
  try {
    const { id_dependentes } = req.params;

    const dependente = await Perfis.findByPk(id_dependentes);
    if (!dependente) {
      return res.status(404).json({ message: 'Dependente não encontrado.' });
    }

    await dependente.destroy();

    res.json({ message: 'Dependente eliminado com sucesso.' });

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Erro ao eliminar dependente.' });
  }
};
