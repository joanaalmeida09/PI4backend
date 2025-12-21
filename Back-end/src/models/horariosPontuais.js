const { DataTypes } = require("sequelize");
const { sequelize } = require("../config/database");

const HorariosPontuais = sequelize.define(
  "horarios_pontuais",
  {
    id_horarios_pontuais: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true
    },

    id_medicos: {
      type: DataTypes.INTEGER,
      allowNull: false
    },

    data: {
      type: DataTypes.DATEONLY,
      allowNull: false
    },

    horario_inicio: {
      type: DataTypes.TIME,
      allowNull: false
    },

    horario_fim: {
      type: DataTypes.TIME,
      allowNull: false
    },

    notas: {
      type: DataTypes.TEXT,
      allowNull: true
    }
  },
  {
    tableName: "horarios_pontuais",
    timestamps: false
  }
);

module.exports = HorariosPontuais;
