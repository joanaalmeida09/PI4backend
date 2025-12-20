const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const Parentesco = sequelize.define('Parentesco', {
    id_parentesco: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    designacao: {
        type: DataTypes.STRING(50),
        allowNull: false
    }
}, {
    tableName: 'parentesco',
    timestamps: false
});

module.exports = Parentesco;
