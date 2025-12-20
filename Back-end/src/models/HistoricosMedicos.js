const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const HistoricoMedico = sequelize.define('HistoricoMedico', {
    id_historicos_medicos: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    condicoes_saude: {
        type: DataTypes.STRING(250),
        allowNull: true
    },
    medicamentos: {
        type: DataTypes.STRING(100),
        allowNull: true
    },
    alergias: {
        type: DataTypes.STRING(250),
        allowNull: true
    },
    cirurgias_ant: {
        type: DataTypes.STRING(250),
        allowNull: true
    },
    internamentos: {
        type: DataTypes.STRING(250),
        allowNull: true
    },
    gravidez: {
        type: DataTypes.BOOLEAN,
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
    tableName: 'historicos_medicos',
    timestamps: false
});

module.exports = HistoricoMedico;
