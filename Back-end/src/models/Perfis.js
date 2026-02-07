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
        type: DataTypes.STRING(100),
        allowNull: true
    },
    n_utente: DataTypes.INTEGER,
    data_nasc: DataTypes.DATE,
    contacto_tel: DataTypes.STRING(20),
    profissao: DataTypes.STRING(100),
    morada: DataTypes.STRING(100),
    cod_postal: DataTypes.STRING(20),
    nif: DataTypes.STRING(20),
    responsavel: DataTypes.STRING(100),
    id_generos: DataTypes.INTEGER,
    id_estados_civis: DataTypes.INTEGER,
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