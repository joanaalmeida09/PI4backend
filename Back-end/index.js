require('dotenv').config();
// Force deploy timestamp: 2026-01-02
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
            console.log("A executar migrações de esquema...");
            
            // Perfis
            await sequelize.query(`ALTER TABLE perfis ALTER COLUMN nome TYPE VARCHAR(100);`);
            await sequelize.query(`ALTER TABLE perfis ALTER COLUMN profissao TYPE VARCHAR(100);`);
            await sequelize.query(`ALTER TABLE perfis ALTER COLUMN morada TYPE VARCHAR(100);`);
            await sequelize.query(`ALTER TABLE perfis ALTER COLUMN responsavel TYPE VARCHAR(100);`);
            await sequelize.query(`ALTER TABLE perfis ALTER COLUMN contacto_tel TYPE VARCHAR(20);`);
            await sequelize.query(`ALTER TABLE perfis ALTER COLUMN cod_postal TYPE VARCHAR(20);`);
            await sequelize.query(`ALTER TABLE perfis ALTER COLUMN nif TYPE VARCHAR(20);`);
            
            // Planos de Tratamento - substituir id_medicos por id_utilizadores
            console.log("A atualizar tabela planos_tratamento...");
            try {
                await sequelize.query(`ALTER TABLE planos_tratamento DROP COLUMN IF EXISTS id_medicos;`);
                await sequelize.query(`ALTER TABLE planos_tratamento ADD COLUMN IF NOT EXISTS id_utilizadores INTEGER;`);
                console.log("Tabela planos_tratamento atualizada com sucesso (id_medicos -> id_utilizadores).");
            } catch (e) {
                console.log("Erro ao alterar planos_tratamento: " + e.message);
            }

            // Exames Clínicos - substituir id_medicos por id_utilizadores
            console.log("A atualizar tabela exames_clinicos...");
            try {
                await sequelize.query(`ALTER TABLE exames_clinicos DROP COLUMN IF EXISTS id_medicos;`);
                await sequelize.query(`ALTER TABLE exames_clinicos ADD COLUMN IF NOT EXISTS id_utilizadores INTEGER;`);
                console.log("Tabela exames_clinicos atualizada com sucesso (id_medicos -> id_utilizadores).");
            } catch (e) {
                console.log("Erro ao alterar exames_clinicos: " + e.message);
            }

            // Historicos Dentario - adicionar ficheiro_nomes
            console.log("A atualizar tabela historicos_dentario...");
            try {
                await sequelize.query(`ALTER TABLE historicos_dentario ADD COLUMN IF NOT EXISTS ficheiro_nomes VARCHAR(255);`);
                console.log("Tabela historicos_dentario atualizada com sucesso (ficheiro_nomes).");
            } catch (e) {
                console.log("Erro ao alterar historicos_dentario: " + e.message);
            }
            
            console.log("Migrações executadas com sucesso.");
        } catch (sqlError) {
            // Ignorar erro se já estiver atualizado ou se der erro de SQL (para não parar o servidor)
            console.log("Nota sobre migrações: " + sqlError.message);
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