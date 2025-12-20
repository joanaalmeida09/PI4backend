const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const SubsistemaSaude = sequelize.define('SubsistemaSaude', {
    id_subsistemas_saude: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    designacao: {
        type: DataTypes.STRING(100),
        allowNull: false
    }
}, {
    tableName: 'subsistemas_saude',
    timestamps: false
});

module.exports = SubsistemaSaude;
