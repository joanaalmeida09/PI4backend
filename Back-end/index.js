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
        
        // Reverter para sync normal para evitar erros com Views (como na tabela tipo_consultas)
        if (process.env.NODE_ENV !== 'production') {
            await sequelize.sync();
        }

        // Executar alterações manuais na tabela Perfis para aumentar os limites
        try {
            console.log("A atualizar limites da tabela Perfis...");
            await sequelize.query(`ALTER TABLE perfis ALTER COLUMN nome TYPE VARCHAR(100);`);
            await sequelize.query(`ALTER TABLE perfis ALTER COLUMN profissao TYPE VARCHAR(100);`);
            await sequelize.query(`ALTER TABLE perfis ALTER COLUMN morada TYPE VARCHAR(100);`);
            await sequelize.query(`ALTER TABLE perfis ALTER COLUMN responsavel TYPE VARCHAR(100);`);
            await sequelize.query(`ALTER TABLE perfis ALTER COLUMN contacto_tel TYPE VARCHAR(20);`);
            await sequelize.query(`ALTER TABLE perfis ALTER COLUMN cod_postal TYPE VARCHAR(20);`);
            await sequelize.query(`ALTER TABLE perfis ALTER COLUMN nif TYPE VARCHAR(20);`);
            console.log("Tabela Perfis atualizada com sucesso.");

            // Atualizar tabela planos_tratamento para permitir id_medicos nulo
            console.log("A atualizar tabela planos_tratamento...");
            await sequelize.query(`ALTER TABLE planos_tratamento ALTER COLUMN id_medicos DROP NOT NULL;`);
            console.log("Tabela planos_tratamento atualizada com sucesso.");
        } catch (sqlError) {
            // Ignorar erro se já estiver atualizado ou se der erro de SQL (para não parar o servidor)
            console.log("Nota: Tentativa de alterar colunas falhou (provavelmente já estão atualizadas ou erro de permissão).", sqlError.message);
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