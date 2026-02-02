const PlanosTratamento = require("../models/PlanosTratamento");
const Medicos = require("../models/Medicos");
const Utilizador = require("../models/Utilizadores");
const { uploadFile } = require("../services/cloudinaryService");

/**
 * CRIAR PLANO DE TRATAMENTO
 * POST /planos-tratamento/:id_perfis
 */
exports.criarPlano = async (req, res) => {
  try {
    const { id_perfis } = req.params;
    const { nome_plano, observacoes, data_fim } = req.body;

    // Usar diretamente o ID do utilizador logado (Gestor ou Médico)
    const id_utilizadores = req.user.id_utilizadores;
    
    const dados = { id_perfis, nome_plano, observacoes, data_fim };

    // Se houver ficheiro, faz upload ao Cloudinary
    if (req.file) {
      if (!process.env.CLOUDINARY_CLOUD_NAME || !process.env.CLOUDINARY_API_KEY || !process.env.CLOUDINARY_API_SECRET) {
        console.error("Configuração do Cloudinary em falta.");
        return res.status(500).json({ 
          message: "Erro de configuração do servidor (Cloudinary)." 
        });
      }

      try {
        const fileUrl = await uploadFile(
          req.file.buffer,
          `plano-tratamento-${id_perfis}-${Date.now()}`,
          "planos-tratamento"
        );
        dados.ficheiro_url = fileUrl;
        dados.nome_ficheiro = req.file.originalname;
      } catch (uploadError) {
        console.error("Erro ao fazer upload:", uploadError);
        return res.status(500).json({ 
          message: "Erro ao fazer upload do ficheiro: " + uploadError.message 
        });
      }
    }

    const plano = await PlanosTratamento.create({
      ...dados,
      id_utilizadores,
      data_criacao: new Date()
    });

    res.status(201).json({
      message: "Plano de tratamento criado com sucesso.",
      plano
    });

  } catch (error) {
    console.error("Erro ao criar plano de tratamento:", error);
    res.status(500).json({ 
      message: "Erro ao criar plano de tratamento.", 
      error: error.message,
      stack: error.stack 
    });
  }
};

/**
 * LISTAR PLANOS DO PACIENTE
 * GET /planos-tratamento/paciente/:id_perfis
 */
exports.listarPlanosPaciente = async (req, res) => {
  try {
    const { id_perfis } = req.params;
    
    console.log('Buscando planos para id_perfis:', id_perfis);

    const Utilizadores = require('../models/Utilizadores');
    const Medico = require('../models/Medicos');

    const planos = await PlanosTratamento.findAll({
      where: { id_perfis },
      include: [
        {
          model: Utilizadores,
          attributes: ['id_utilizadores'],
          required: false,
          include: [
            {
              model: Medico,
              as: 'Medico',
              attributes: ['nome_med', 'id_medicos'],
              required: false
            }
          ]
        }
      ],
      order: [["data_criacao", "DESC"]],
      raw: false
    });
    
    console.log('Planos encontrados:', planos.length);

    res.json({ planos });

  } catch (error) {
    console.error('Erro ao listar planos:', error);
    res.status(500).json({ 
      message: "Erro ao listar planos de tratamento.",
      error: error.message 
    });
  }
};

/**
 * LISTAR PLANOS DO MÉDICO LOGADO
 * GET /planos-tratamento/medico
 */
exports.listarPlanosMedico = async (req, res) => {
  try {
    // Listar planos criados pelo utilizador logado
    const planos = await PlanosTratamento.findAll({
      where: { id_utilizadores: req.user.id_utilizadores },
      order: [["data_criacao", "DESC"]]
    });

    res.json({ planos });

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Erro ao listar planos de tratamento." });
  }
};

/** * DOWNLOAD DE PLANO DE TRATAMENTO
 * GET /planos-tratamento/download/:id_planos_tratamento
 */
exports.downloadPlano = async (req, res) => {
  try {
    const { id_planos_tratamento } = req.params;
    const plano = await PlanosTratamento.findByPk(id_planos_tratamento);

    if (!plano) {
      return res.status(404).json({ message: "Plano não encontrado." });
    }

    const axios = require('axios');
    const response = await axios.get(plano.ficheiro_url, { responseType: 'stream' });
    
    const filename = plano.nome_plano ? `${plano.nome_plano}.pdf` : 'plano.pdf';
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
    res.setHeader('Content-Type', response.headers['content-type'] || 'application/pdf');
    
    response.data.pipe(res);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Erro ao descarregar plano." });
  }
};

/** * OBTER PLANO ESPECÍFICO
 * GET /planos-tratamento/:id_planos_tratamento
 */
exports.obterPlano = async (req, res) => {
  try {
    const { id_planos_tratamento } = req.params;

    const plano = await PlanosTratamento.findByPk(id_planos_tratamento);

    if (!plano) {
      return res.status(404).json({ message: "Plano não encontrado." });
    }

    res.json({ plano });

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Erro ao obter plano de tratamento." });
  }
};

/**
 * ATUALIZAR PLANO
 * PUT /planos-tratamento/:id_planos_tratamento
 */
exports.atualizarPlano = async (req, res) => {
  try {
    const { id_planos_tratamento } = req.params;
    const { nome_plano, observacoes, data_fim } = req.body;

    const plano = await PlanosTratamento.findByPk(id_planos_tratamento);

    if (!plano) {
      return res.status(404).json({ message: "Plano não encontrado." });
    }

    // Verificar se o utilizador logado é o dono do plano
    if (plano.id_utilizadores !== req.user.id_utilizadores) {
      return res.status(403).json({ message: "Sem permissão para editar este plano." });
    }

    const dados = { nome_plano, observacoes, data_fim };

    // Se houver novo ficheiro, faz upload ao Cloudinary
    if (req.file) {
      try {
        const fileUrl = await uploadFile(
          req.file.buffer,
          `plano-tratamento-${plano.id_perfis}-${Date.now()}`,
          "planos-tratamento"
        );
        dados.ficheiro_url = fileUrl;
        dados.nome_ficheiro = req.file.originalname;
      } catch (uploadError) {
        console.error("Erro ao fazer upload:", uploadError);
        return res.status(500).json({ 
          message: "Erro ao fazer upload do ficheiro." 
        });
      }
    }

    await plano.update(dados);

    res.json({
      message: "Plano de tratamento atualizado com sucesso.",
      plano
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Erro ao atualizar plano de tratamento." });
  }
};

/**
 * ELIMINAR PLANO
 * DELETE /planos-tratamento/:id_planos_tratamento
 */
exports.eliminarPlano = async (req, res) => {
  try {
    const { id_planos_tratamento } = req.params;

    const plano = await PlanosTratamento.findByPk(id_planos_tratamento);

    if (!plano) {
      return res.status(404).json({ message: "Plano não encontrado." });
    }

    // Verificar se o utilizador logado é o dono do plano
    if (plano.id_utilizadores !== req.user.id_utilizadores) {
      return res.status(403).json({ message: "Sem permissão para eliminar este plano." });
    }

    await plano.destroy();

    res.json({ message: "Plano de tratamento eliminado com sucesso." });

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Erro ao eliminar plano de tratamento." });
  }
};
