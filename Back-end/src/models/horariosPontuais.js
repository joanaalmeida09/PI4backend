const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const HorariosPontuais = sequelize.define('horariosPontuais', {
    id_horarios_pontuais: {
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
    horario_inicio: {
        type: DataTypes.TIME,
        allowNull: true
    },
    horario_fim: {
        type: DataTypes.TIME,
        allowNull: true
    },
    notas: {
        type: DataTypes.TEXT,
    },
}, {
    tableName: 'horarios_pontuais',
    timestamps: false
});

module.exports = HorariosPontuais;