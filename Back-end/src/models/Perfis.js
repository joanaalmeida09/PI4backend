const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');


const Perfis = sequelize.define('Perfis', {
    id_perfis: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    id_utilizadores: {
        type: DataTypes.INTEGER,
        allowNull: false
    },
    nome: {
        type: DataTypes.STRING(30),
        allowNull: true
    },
    n_utente: DataTypes.INTEGER,
    data_nasc: DataTypes.DATE,
    contacto_tel: DataTypes.STRING(12),
    profissao: DataTypes.STRING(15),
    morada: DataTypes.STRING(30),
    cod_postal: DataTypes.STRING(8),
    nif: DataTypes.STRING(15),
    responsavel: DataTypes.STRING(30),
    notas: DataTypes.STRING(200),
    id_subsistemas_saude: DataTypes.INTEGER,
    id_parentesco: DataTypes.INTEGER,
    alcunhas: DataTypes.STRING(2),
    ativo: DataTypes.BOOLEAN
}, {
    tableName: 'perfis',
    timestamps: false
});

module.exports = Perfis;