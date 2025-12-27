# 🔐 Autenticação

**Base URL:** `https://pi4backend.onrender.com`

---

## 1. Login
**Endpoint:** `POST /auth/login`

Efetua o login de um utilizador e retorna um token JWT.

**Request Body:**
```json
{
  "email": "user@example.com",
  "palavra_passe": "password123"
}
```

**Response (200 OK):**
```json
{
  "message": "Login efetuado com sucesso.",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id_utilizadores": 1,
    "id_tipo_utilizadores": 1,
    "id_perfis": 5
  }
}
```

**Response (400 Bad Request):**
```json
{
  "message": "Email e palavra-passe obrigatórios."
}
```

**Response (401 Unauthorized):**
```json
{
  "message": "Credenciais inválidas."
}
```

**Notas:**
- O token expira em 24 horas
- Para utilizadores do tipo PACIENTE (id_tipo_utilizadores = 1), é retornado o id_perfis
- Para outros tipos de utilizadores (médico, gestor, etc.), id_perfis será null

---

## 2. Registo
**Endpoint:** `POST /auth/register`

Cria uma nova conta de utilizador.

**Request Body:**
```json
{
  "email": "newuser@example.com",
  "palavra_passe": "password123",
  "id_tipo_utilizadores": 1
}
```

**Response (201 Created):**
```json
{
  "message": "Conta criada com sucesso!",
  "user": {
    "id": 1,
    "email": "newuser@example.com",
    "tipo": 1,
    "id_perfis": 5
  }
}
```

**Response (400 Bad Request):**
```json
{
  "message": "Email e palavra-passe são obrigatórios."
}
```

**Response (409 Conflict):**
```json
{
  "message": "Já existe uma conta com este email."
}
```

**Notas:**
- Se o tipo de utilizador for PACIENTE (1), um perfil associado é criado automaticamente
- Para outros tipos de utilizadores, id_perfis será null

---

## 3. Recuperação de Palavra-Passe - Solicitar Código
**Endpoint:** `POST /auth/forgot-password`

Solicita um código de recuperação de palavra-passe via email.

**Request Body:**
```json
{
  "email": "user@example.com"
}
```

**Response (200 OK):**
```json
{
  "message": "Código de recuperação enviado por email."
}
```

**Response (400 Bad Request):**
```json
{
  "message": "Email é obrigatório."
}
```

**Notas:**
- O código é válido por 15 minutos
- Um email com o código é enviado para o endereço fornecido
- Se o email não existir no sistema, a resposta é a mesma (por segurança)

---

## 4. Recuperação de Palavra-Passe - Verificar Código
**Endpoint:** `POST /auth/verify-reset-code`

Verifica se o código de recuperação é válido.

**Request Body:**
```json
{
  "email": "user@example.com",
  "codigo": "12345"
}
```

**Response (200 OK):**
```json
{
  "message": "Código verificado com sucesso.",
  "email": "user@example.com"
}
```

**Response (400 Bad Request):**
```json
{
  "message": "Email e código obrigatórios."
}
```

**Response (401 Unauthorized):**
```json
{
  "message": "Código inválido."
}
```

ou

```json
{
  "message": "Código expirado."
}
```

---

## 5. Recuperação de Palavra-Passe - Redefinir
**Endpoint:** `POST /auth/reset-password`

Redefine a palavra-passe após a validação do código.

**Request Body:**
```json
{
  "email": "user@example.com",
  "codigo": "12345",
  "nova_palavra_passe": "newpassword123"
}
```

**Response (200 OK):**
```json
{
  "message": "Palavra-passe alterada com sucesso. Pode fazer login.",
  "email": "user@example.com"
}
```

**Response (400 Bad Request):**
```json
{
  "message": "Todos os campos são obrigatórios."
}
```

**Response (401 Unauthorized):**
```json
{
  "message": "Código inválido."
}
```

ou

```json
{
  "message": "Código expirado."
}
```

---

## 🔐 Autenticação em Endpoints Protegidos

Endpoints protegidos requerem um token JWT válido no header `Authorization`:

```
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

**Response (401 Unauthorized) - Token em falta:**
```json
{
  "message": "Token em falta."
}
```

**Response (403 Forbidden) - Token inválido:**
```json
{
  "message": "Token inválido."
}
```

---

[← Voltar ao Índice](./API.md)
