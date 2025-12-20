const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const HabitosEstilosVida = sequelize.define('HabitosEstilosVida', {
    id_habitos_estilos_vida: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    higiene_oral: {
        type: DataTypes.STRING(200),
        allowNull: true
    },
    alimentacao: {
        type: DataTypes.STRING(200),
        allowNull: true
    },
    consumo_substancias: {
        type: DataTypes.STRING(200),
        allowNull: true
    },
    bruxismo: {
        type: DataTypes.STRING(200),
        allowNull: true
    },
    ativ_desportiva: {
        type: DataTypes.STRING(200),
        allowNull: true
    },
    id_perfis: {
        type: DataTypes.INTEGER,
        allowNull: false
    },
    data: {
        type: DataTypes.DATE,
        allowNull: false
    }
}, {
    tableName: 'habitos_estilos_vida',
    timestamps: false
});

module.exports = HabitosEstilosVida;
