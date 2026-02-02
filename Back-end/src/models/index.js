const { sequelize } = require("../config/database");

// Importar todos os models
const TipoConsulta = require("./TipoConsultas");
const TipoMarcacao = require("./TipoMarcacao");

const Medico = require("./Medicos");
const Especialidade = require("./Especialidades");

const Utilizador = require("./Utilizadores");
const TipoUtilizador = require("./TipoUtilizadores");

const Perfil = require("./Perfis");
const Genero = require("./Genero");
const EstadoCivil = require("./EstadoCivil");
const SubsistemaSaude = require("./SubsistemasSaude");
const Parentesco = require("./Parentesco");
const Consentimentos = require("./Consentimentos");

const HabitosEstilosVida = require("./HabitosEstilosVida");
const HistoricoDentario = require("./HistoricosDentario");
const HistoricoMedico = require("./HistoricosMedicos");

const Consulta = require("./Consultas");
const Documento = require("./Documentos");
const TipoDocumento = require("./TipoDocumentos");

const Notificacao = require("./Notificacoes");
const TipoNotificacao = require("./TipoNotificacoes");

const PlanosTratamento = require("./PlanosTratamento");
const ExamesClinico = require("./ExamesClinico");


// UTILIZADORES & PERFILES

TipoUtilizador.hasMany(Utilizador, { foreignKey: "id_tipo_utilizadores" });
Utilizador.belongsTo(TipoUtilizador, { foreignKey: "id_tipo_utilizadores" });

Utilizador.hasOne(Perfil, { foreignKey: "id_utilizadores" });
Perfil.belongsTo(Utilizador, { foreignKey: "id_utilizadores" });

Genero.hasMany(Perfil, { foreignKey: "id_generos" });
Perfil.belongsTo(Genero, { foreignKey: "id_generos" });

EstadoCivil.hasMany(Perfil, { foreignKey: "id_estados_civis" });
Perfil.belongsTo(EstadoCivil, { foreignKey: "id_estados_civis" });

SubsistemaSaude.hasMany(Perfil, { foreignKey: "id_subsistemas_saude" });
Perfil.belongsTo(SubsistemaSaude, { foreignKey: "id_subsistemas_saude" });

Parentesco.hasMany(Perfil, { foreignKey: "id_parentesco" });
Perfil.belongsTo(Parentesco, { foreignKey: "id_parentesco" });



// MÉDICOS & ESPECIALIDADES

Utilizador.hasOne(Medico, { foreignKey: "id_utilizadores" });
Medico.belongsTo(Utilizador, { foreignKey: "id_utilizadores" });

Especialidade.hasMany(Medico, { foreignKey: "id_especialidades" });
Medico.belongsTo(Especialidade, { foreignKey: "id_especialidades" });

TipoUtilizador.hasMany(Medico, { foreignKey: "id_tipo_utilizadores" });
Medico.belongsTo(TipoUtilizador, { foreignKey: "id_tipo_utilizadores" });



// CONSULTAS

Perfil.hasMany(Consulta, { foreignKey: "id_perfis" });
Consulta.belongsTo(Perfil, { foreignKey: "id_perfis" });

Medico.hasMany(Consulta, { foreignKey: "id_medicos" });
Consulta.belongsTo(Medico, { foreignKey: "id_medicos" });

TipoConsulta.hasMany(Consulta, { foreignKey: "id_tipo_consultas" });
Consulta.belongsTo(TipoConsulta, { foreignKey: "id_tipo_consultas" });

TipoMarcacao.hasMany(Consulta, { foreignKey: "id_tipo_marcacao" });
Consulta.belongsTo(TipoMarcacao, { foreignKey: "id_tipo_marcacao" });


// DOCUMENTOS

Consulta.hasMany(Documento, { foreignKey: "id_consultas" });
Documento.belongsTo(Consulta, { foreignKey: "id_consultas" });

TipoDocumento.hasMany(Documento, { foreignKey: "id_tipo_documentos" });
Documento.belongsTo(TipoDocumento, { foreignKey: "id_tipo_documentos" });



// NOTIFICAÇÕES

Perfil.hasMany(Notificacao, { foreignKey: "id_perfis" });
Notificacao.belongsTo(Perfil, { foreignKey: "id_perfis" });

TipoNotificacao.hasMany(Notificacao, { foreignKey: "id_tipo_notificacoes" });
Notificacao.belongsTo(TipoNotificacao, { foreignKey: "id_tipo_notificacoes" });



// HÁBITOS, HISTÓRICOS MÉDICOS & DENTÁRIOS

Perfil.hasMany(HabitosEstilosVida, { foreignKey: "id_perfis" });
HabitosEstilosVida.belongsTo(Perfil, { foreignKey: "id_perfis" });

Perfil.hasMany(HistoricoDentario, { foreignKey: "id_perfis" });
HistoricoDentario.belongsTo(Perfil, { foreignKey: "id_perfis" });

Perfil.hasMany(HistoricoMedico, { foreignKey: "id_perfis" });
HistoricoMedico.belongsTo(Perfil, { foreignKey: "id_perfis" });

//Perfil.hasMany(Consentimentos, { foreignKey: "id_perfis" });
//Consentimentos.belongsTo(Perfil, { foreignKey: "id_perfis" });

Perfil.hasMany(Consentimentos, {
  foreignKey: "id_perfis",
  as: "consentimentos"
});

Consentimentos.belongsTo(Perfil, {
  foreignKey: "id_perfis",
  as: "perfil"
});


// EXAMES CLÍNICOS

Perfil.hasMany(ExamesClinico, { foreignKey: "id_perfis" });
ExamesClinico.belongsTo(Perfil, { foreignKey: "id_perfis" });

Utilizador.hasMany(ExamesClinico, { foreignKey: "id_utilizadores" });
ExamesClinico.belongsTo(Utilizador, { foreignKey: "id_utilizadores" });


// PLANOS DE TRATAMENTO

Perfil.hasMany(PlanosTratamento, { foreignKey: "id_perfis" });
PlanosTratamento.belongsTo(Perfil, { foreignKey: "id_perfis" });

Utilizador.hasMany(PlanosTratamento, { foreignKey: "id_utilizadores" });
PlanosTratamento.belongsTo(Utilizador, { foreignKey: "id_utilizadores" });


// EXPORTAÇÃO FINAL

module.exports = {
    sequelize,

    TipoConsulta,
    TipoMarcacao,

    Medico,
    Especialidade,

    Utilizador,
    TipoUtilizador,

    Perfil,
    Genero,
    EstadoCivil,
    SubsistemaSaude,
    Parentesco,
    Consentimentos,

    HabitosEstilosVida,
    HistoricoDentario,
    HistoricoMedico,

    Consulta,
    Documento,
    TipoDocumento,

    Notificacao,
    TipoNotificacao,

    PlanosTratamento,
    ExamesClinico
};
