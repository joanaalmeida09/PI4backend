const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const TipoDocumentos = sequelize.define('TipoDocumentos', {
    id_tipo_documentos: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },

    designacao: {
        type: DataTypes.STRING(50),
        allowNull: false
    }

}, {
    tableName: 'tipo_documentos',
    timestamps: false
});

module.exports = TipoDocumentos;
