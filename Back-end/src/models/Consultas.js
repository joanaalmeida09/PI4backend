const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const Consultas = sequelize.define('Consultas', {
    id_consultas: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },

    data_consulta: {
        type: DataTypes.DATEONLY,
        allowNull: true
    },

    horario_inicio: {
        type: DataTypes.TIME,
        allowNull: true
    },

    horario_fim: {
        type: DataTypes.TIME,
        allowNull: true
    },

    observacoes: {
        type: DataTypes.STRING(200),
        allowNull: true
    },
    estado: {
        type: DataTypes.STRING(20),
        allowNull: false,
        defaultValue: "confirmada"
    },

    id_perfis: {
        type: DataTypes.INTEGER,
        allowNull: true
    },

    id_medicos: {
        type: DataTypes.INTEGER,
        allowNull: true
    },

    id_tipo_marcacao: {
        type: DataTypes.INTEGER,
        allowNull: true
    },

    id_tipo_consultas: {
        type: DataTypes.INTEGER,
        allowNull: true
    }
}, {
    tableName: 'consultas',
    timestamps: false
});

module.exports = Consultas;
