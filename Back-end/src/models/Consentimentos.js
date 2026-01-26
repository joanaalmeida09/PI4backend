const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const Consentimentos = sequelize.define('Consentimentos', {
    id_consentimentos: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },

    id_perfis: {
        type: DataTypes.INTEGER,
        allowNull: false
    },

    estado: {
        type: DataTypes.ENUM("em_falta", "assinado"),
        defaultValue: "em_falta"
    },

    ficheiro_assinado: {
        type: DataTypes.TEXT,
        allowNull: true
    },

    data_assinatura: {
        type: DataTypes.DATE,
        allowNull: true
    },
}, {
    tableName: 'consentimentos',
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at'
});

module.exports = Consentimentos;