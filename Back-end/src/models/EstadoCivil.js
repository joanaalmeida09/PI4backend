const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const EstadoCivil = sequelize.define('EstadoCivil', {
    id_estados_civis: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    designacao: {
        type: DataTypes.STRING(20),
        allowNull: false
    }
}, {
    tableName: 'estados_civis',
    timestamps: false
});

module.exports = EstadoCivil;
