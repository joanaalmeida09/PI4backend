const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const TipoUtilizadores = sequelize.define('TipoUtilizadores', {
    id_tipo_utilizadores: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },

    designacao: {
        type: DataTypes.STRING(50),
        allowNull: false
    }

}, {
    tableName: 'tipo_utilizadores',
    timestamps: false
});

module.exports = TipoUtilizadores;
