const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const TipoMarcacao = sequelize.define('TipoMarcacao', {
    id_tipo_marcacao: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },

    designacao: {
        type: DataTypes.STRING(200),
        allowNull: false
    }

}, {
    tableName: 'tipo_marcacao',
    timestamps: false
});

module.exports = TipoMarcacao;
