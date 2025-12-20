const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const TipoConsultas = sequelize.define('TipoConsultas', {
    id_tipo_consultas: {
        type: DataTypes.INTEGER,
        primaryKey: true,
    },

    designacao: {
        type: DataTypes.STRING(40),
        allowNull: false
    },

    duracao: {
        type: DataTypes.INTEGER,
    }

}, {
    tableName: 'tipo_consultas',
    timestamps: false
});

module.exports = TipoConsultas;
