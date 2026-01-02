const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const ExamesClínicos = sequelize.define('ExamesClínicos', {
    id_exames_clinicos: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    tipo_exame: {
        type: DataTypes.STRING(100),
        allowNull: true
    },
    ficheiro_url: {
        type: DataTypes.STRING,
        allowNull: true
    },
    nome_ficheiro: {
        type: DataTypes.STRING(255),
        allowNull: true
    },
    data_upload: {
        type: DataTypes.DATE,
        allowNull: false
    },
    id_perfis: {
        type: DataTypes.INTEGER,
        allowNull: false
    },
    id_utilizadores: {
        type: DataTypes.INTEGER,
        allowNull: true
    }
}, {
    tableName: 'exames_clinicos',
    timestamps: false
});

module.exports = ExamesClínicos;
