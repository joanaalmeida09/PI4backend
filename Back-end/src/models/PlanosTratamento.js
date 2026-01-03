const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const PlanosTratamento = sequelize.define('PlanosTratamento', {
    id_planos_tratamento: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    nome_plano: {
        type: DataTypes.STRING(250),
        allowNull: true
    },
    observacoes: {
        type: DataTypes.TEXT,
        allowNull: true
    },
    ficheiro_url: {
        type: DataTypes.STRING,
        allowNull: true
    },
    nome_ficheiro: {
        type: DataTypes.STRING(255),
        allowNull: true
    },
    data_criacao: {
        type: DataTypes.DATE,
        allowNull: false
    },
    data_fim: {
        type: DataTypes.DATE,
        allowNull: true
    },
    id_perfis: {
        type: DataTypes.INTEGER,
        allowNull: false
    },
    id_utilizadores: {
        type: DataTypes.INTEGER,
        allowNull: true
    }
}, {
    tableName: 'planos_tratamento',
    timestamps: false
});

module.exports = PlanosTratamento;
