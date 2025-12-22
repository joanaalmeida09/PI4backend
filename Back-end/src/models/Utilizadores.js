const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const Utilizadores = sequelize.define('Utilizadores', {
    id_utilizadores: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },

    email: {
        type: DataTypes.STRING(50),
        allowNull: false
    },

    palavra_passe: {
        type: DataTypes.STRING(255),
        allowNull: false
    },

    id_perfis: {
        type: DataTypes.INTEGER,
        allowNull: true
    },

    id_tipo_utilizadores: {
        type: DataTypes.INTEGER,
        allowNull: false
    },

    reset_code: {
        type: DataTypes.STRING(10),
        allowNull: true
    },

    reset_expires: {
        type: DataTypes.DATE,
        allowNull: true
    }

}, {
    tableName: 'utilizadores',
    timestamps: false
});

module.exports = Utilizadores;
