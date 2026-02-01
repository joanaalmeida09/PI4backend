require('dotenv').config();
const { Sequelize } = require('sequelize');

// Se estiver em produção (Render), usa DATABASE_URL
// Se não, constrói a partir das variáveis individuais
const sequelize = process.env.DATABASE_URL 
  ? new Sequelize(process.env.DATABASE_URL, {
      dialect: 'postgres',
      logging: false,
      timezone: '+00:00',
      ssl: true,
      dialectOptions: {
        ssl: {
          require: true,
          rejectUnauthorized: false
        }
      },
      pool: {
        max: 5,
        min: 1,
        acquire: 30000,
        idle: 10000
      }
    })
  : new Sequelize({
      host: process.env.DB_HOST,
      port: process.env.DB_PORT, 
      dialect: process.env.DB_DIALECT || 'postgres',
      username: process.env.DB_USER,
      password: process.env.DB_PASSWORD,
      database: process.env.DB_NAME,
      logging: console.log,
      timezone: '+00:00',
      pool: {
          max: 15,       
          min: 5,        
          acquire: 60000, 
          idle: 10000    
      }
  });

async function connectDb() {
    try {
        await sequelize.authenticate();
        console.log('Database connected successfully');
    } catch (err) {
        console.error('DB connection error', err);
        throw err;
    }
}

module.exports = { sequelize, connectDb };