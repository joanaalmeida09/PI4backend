const { Sequelize } = require('sequelize');
require('dotenv').config();

const sequelize = new Sequelize(process.env.DB_NAME, process.env.DB_USER, process.env.DB_PASSWORD, {
  host: process.env.DB_HOST,
  dialect: 'postgres',
  logging: false,
});

async function updateSchema() {
  try {
    await sequelize.authenticate();
    console.log('Connected.');

    // Adicionar coluna nome_ficheiro
    try {
        await sequelize.query(`ALTER TABLE planos_tratamento ADD COLUMN IF NOT EXISTS nome_ficheiro VARCHAR(255);`);
        console.log("Coluna nome_ficheiro adicionada com sucesso.");
    } catch (e) {
        console.error("Erro ao adicionar nome_ficheiro:", e.message);
    }

  } catch (error) {
    console.error('Error:', error);
  } finally {
    await sequelize.close();
  }
}

updateSchema();
