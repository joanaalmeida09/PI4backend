require('dotenv').config();
const { Sequelize } = require('sequelize');

const sequelize = new Sequelize({
    host: process.env.DB_HOST,
    port: process.env.DB_PORT, 
    dialect: process.env.DB_DIALECT,
    username: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    logging: console.log, 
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