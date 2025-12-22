require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { connectDb } = require('./src/config/database');
const { sequelize } = require('./src/models');
const routes = require('./src/routes');
const app = express();
const port = process.env.PORT || 8000;

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cors());

app.use('/', routes);

async function startServer() {
    try {
        await connectDb();
        // Só sincroniza em desenvolvimento
        if (process.env.NODE_ENV !== 'production') {
            await sequelize.sync();
        }
        
        app.listen(port, () => {
            console.log(`Server listening on http://localhost:${port}`);
        });
    } catch (err) {
        console.error('Failed to start server:', err);
        process.exit(1);
    }
}

startServer();