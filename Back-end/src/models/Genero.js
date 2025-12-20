const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const Genero = sequelize.define('Genero', {
    id_generos: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    designacao: {
        type: DataTypes.STRING(15),
        allowNull: false
    }
}, {
    tableName: 'generos',
    timestamps: false
});

module.exports = Genero;
