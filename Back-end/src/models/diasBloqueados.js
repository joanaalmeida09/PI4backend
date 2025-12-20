const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const diasBloqueados = sequelize.define('diasBloqueados', {
    id_dias_bloqueados: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },

    id_medicos: {
        type: DataTypes.INTEGER,
        allowNull: true
    },

    data: {
        type: DataTypes.DATEONLY,
        allowNull: true
    },

    motivo: {
        type: DataTypes.TEXT,
    },
}, {
    tableName: 'dias_bloqueados',
    timestamps: false
});

module.exports = diasBloqueados;