const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const HistoricoDentario = sequelize.define('HistoricoDentario', {
    id_historicos_dentario: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    mot_consulta: {
        type: DataTypes.STRING(250),
        allowNull: true
    },
    cond_preexistentes: {
        type: DataTypes.STRING(250),
        allowNull: true
    },
    trat_ant: {
        type: DataTypes.STRING(250),
        allowNull: true
    },
    exp_anestesia: {
        type: DataTypes.STRING(250),
        allowNull: true
    },
    sensibilidade: {
        type: DataTypes.STRING(250),
        allowNull: true
    },
    ficheiro_consentimento_url: {
        type: DataTypes.STRING,
        allowNull: true
    },
    ficheiro_nomes: {
        type: DataTypes.STRING,
        allowNull: true
    },
    id_perfis: {
        type: DataTypes.INTEGER,
        allowNull: false
    },
    data: {
        type: DataTypes.DATE,
        allowNull: false
    }
}, {
    tableName: 'historicos_dentario',
    timestamps: false
});

module.exports = HistoricoDentario;
