const { Sequelize } = require('sequelize');
require('dotenv').config();

const sequelize = new Sequelize(process.env.DB_NAME, process.env.DB_USER, process.env.DB_PASSWORD, {
  host: process.env.DB_HOST,
  dialect: 'postgres',
  logging: console.log,
});

async function fixTable() {
  try {
    await sequelize.authenticate();
    console.log('Connected.');

    // Add id_utilizadores if not exists
    try {
        await sequelize.query(`ALTER TABLE planos_tratamento ADD COLUMN IF NOT EXISTS id_utilizadores INTEGER;`);
        console.log("Added id_utilizadores.");
    } catch (e) {
        console.error("Error adding id_utilizadores:", e.message);
    }

    // Drop id_medicos if exists (might fail if FK)
    try {
        await sequelize.query(`ALTER TABLE planos_tratamento DROP COLUMN IF EXISTS id_medicos;`);
        console.log("Dropped id_medicos.");
    } catch (e) {
        console.error("Error dropping id_medicos:", e.message);
    }

  } catch (error) {
    console.error('Error:', error);
  } finally {
    await sequelize.close();
  }
}

fixTable();
