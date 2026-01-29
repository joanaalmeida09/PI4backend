const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const Notificacao = sequelize.define('Notificacao', {
    id_notificacoes: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    descricao: {
        type: DataTypes.STRING(250),
        allowNull: true
    },
    designacao: {
        type: DataTypes.STRING(50),
        allowNull: true
    },
    id_perfis: {
        type: DataTypes.INTEGER,
        allowNull: true
    },
    id_utilizadores: {
        type: DataTypes.INTEGER,
        allowNull: true  
    },
    id_tipo_notificacoes: {
        type: DataTypes.INTEGER,
        allowNull: false
    },
    lida: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: false
    }
}, {
    tableName: 'notificacoes',
    timestamps: false
});

module.exports = Notificacao;
