const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const Especialidades = sequelize.define('Especialidades', {
    id_especialidades: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },

    designacao: {
        type: DataTypes.STRING(50),
        allowNull: false
    }

}, {
    tableName: 'especialidades',
    timestamps: false
});

module.exports = Especialidades;
