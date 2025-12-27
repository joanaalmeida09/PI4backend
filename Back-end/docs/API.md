# API – Projeto PI4

**Base URL:** `https://pi4backend.onrender.com`

---

## 📚 Índice da Documentação

### 🔐 [Autenticação](./autenticacao.md)
- Login
- Registo
- Recuperação de Palavra-Passe
- Autenticação em Endpoints Protegidos

### 👥 [Pacientes](./pacientes.md)
- Criar/Editar/Listar Pacientes
- Perfil do Paciente
- Dependentes
- Histórico de Consentimentos

### 👨‍⚕️ [Médicos](./medicos.md)
- Listar/Criar Médicos
- Especialidades
- Horários Pontuais
- Dias Bloqueados

### 📅 [Marcações e Consultas](./marcacoes.md)
- Agenda
- Consultas
- Tipos de Consulta
- Tipos de Marcação
- Horários

### 📋 [Históricos](./historicos.md)
- Históricos Médicos
- Históricos Dentários
- Exames Clínicos
- Planos de Tratamento

### 📖 [Dados de Referência](./referencia.md)
- Géneros
- Estados Civis
- Hábitos e Estilos de Vida
- Documentos
- Notificações
- Subsistemas de Saúde

---

## 🔐 Autenticação Geral

Todos os endpoints (exceto Login, Registo e Recuperação de Palavra-Passe) requerem um token JWT no header:

```
Authorization: Bearer <token>
```

---

## 📝 Tipos de Utilizadores

| ID | Tipo |
|----|------|
| 1 | Paciente |
| 2 | Gestor |
---

## ⚙️ Configuração Necessária

Variáveis de ambiente:
- `JWT_SECRET`: Chave secreta para tokens JWT
- `DB_*`: Credenciais da base de dados
- `EMAIL_*`: Configuração de email

---

## 📝 Status Codes Comuns

| Código | Significado |
|--------|-------------|
| 200 | OK |
| 201 | Created |
| 400 | Bad Request |
| 401 | Unauthorized |
| 403 | Forbidden |
| 404 | Not Found |
| 409 | Conflict |
| 500 | Server Error |
