const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const TipoNotificacao = sequelize.define('TipoNotificacao', {
    id_tipo_notificacoes: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    designacao: {
        type: DataTypes.STRING(200),
        allowNull: false
    }
}, {
    tableName: 'tipo_notificacoes',
    timestamps: false
});

module.exports = TipoNotificacao;
