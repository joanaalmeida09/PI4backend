const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const Documentos = sequelize.define('Documentos', {
    id_documentos: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },

    titulo: {
        type: DataTypes.STRING(30),
        allowNull: true
    },

    id_consultas: {
        type: DataTypes.INTEGER,
        allowNull: true
    },

    id_tipo_documentos: {
        type: DataTypes.INTEGER,
        allowNull: true
    },

    url: {
        type: DataTypes.STRING(500),
        allowNull: true
    }

}, {
    tableName: 'documentos',
    timestamps: false
});

module.exports = Documentos;
