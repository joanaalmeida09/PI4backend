const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const Medicos = sequelize.define('Medicos', {
    id_medicos: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },

    id_utilizadores: {
        type: DataTypes.INTEGER,
        allowNull: false
    },

    nome_med: {
        type: DataTypes.STRING(50),
        allowNull: false
    },

    n_omd: {
        type: DataTypes.INTEGER,
        allowNull: true
    },

    id_especialidades: {
        type: DataTypes.INTEGER,
        allowNull: false
    },

    alcunha: {
        type: DataTypes.STRING(2),
        allowNull: true
    },
    id_tipo_utilizadores: {
        type: DataTypes.INTEGER,
        allowNull: true
    }

}, {
    tableName: 'medicos',
    timestamps: false
});

module.exports = Medicos;
