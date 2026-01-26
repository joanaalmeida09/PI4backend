require('dotenv').config();
// Force deploy timestamp: 2026-01-26-01
const express = require('express');
const cors = require('cors');
const path = require('path');
const { connectDb } = require('./src/config/database');
const { sequelize } = require('./src/models');
const routes = require('./src/routes');
const app = express();
const port = process.env.PORT || 8000;

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cors());

// Servir ficheiros estáticos da pasta public
app.use(express.static(path.join(__dirname, 'public')));

app.use('/', routes);

async function startServer() {
    try {
        await connectDb();
        
        if (process.env.NODE_ENV !== 'production') {
            await sequelize.sync();
        }

        app.listen(port, () => {
            console.log(`Server listening on port ${port}`);
        });
    } catch (err) {
        console.error('Failed to start server:', err);
        process.exit(1);
    }
}

startServer();