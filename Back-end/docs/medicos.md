# 👨‍⚕️ Médicos

**Base URL:** `https://pi4backend.onrender.com`

---

## 1. Listar Médicos
**Endpoint:** `GET /medicos/`

Lista todos os médicos registados (qualquer utilizador autenticado pode aceder).

**Headers:**
```
Authorization: Bearer <token>
```

**Response (200 OK):**
```json
[
  {
    "id_medicos": 1,
    "nome_med": "Dr. António Costa"
  },
  {
    "id_medicos": 2,
    "nome_med": "Dra. Marta Oliveira"
  }
]
```

**Response (401 Unauthorized):**
```json
{
  "message": "Token em falta."
}
```

---

## 2. Criar Médico
**Endpoint:** `POST /medicos/`

Cria um novo perfil de médico. Apenas **role 2 (Gestor)** pode criar.

**Headers:**
```
Authorization: Bearer <token>
```

**Request Body:**
```json
{
  "email": "newmedico@example.com",
  "nome_med": "Dra. Marta Oliveira",
  "n_omd": "54321",
  "id_especialidades": 2,
  "alcunha": "Dra. Marta"
}
```

**Response (201 Created):**
```json
{
  "message": "Médico criado com sucesso e email enviado.",
  "medico": {
    "id_medicos": 2,
    "id_utilizadores": 3,
    "nome_med": "Dra. Marta Oliveira",
    "n_omd": "54321",
    "id_especialidades": 2,
    "alcunha": "Dra. Marta",
    "id_tipo_utilizadores": 2
  }
}
```

**Notas:**
- Password temporária é gerada e enviada por email
- `n_omd` é o número de ordem do médico
- `alcunha` é um apelido/nome comum para o médico

**Response (400 Bad Request):**
```json
{
  "message": "Campos obrigatórios em falta."
}
```

**Response (409 Conflict):**
```json
{
  "message": "Já existe um utilizador com este email."
}
```

---

## 3. Especialidades
**Endpoint:** `GET /especialidades/`

Lista todas as especialidades médicas disponíveis.

**Headers:**
```
Authorization: Bearer <token>
```

**Response (200 OK):**
```json
[
  {
    "id_especialidades": 1,
    "nome": "Cardiologia"
  },
  {
    "id_especialidades": 2,
    "nome": "Oftalmologia"
  }
]
```

---

## 4. Horários Pontuais
**Endpoint:** `GET /horarios-pontuais/medico/:id_medicos`

Obtém os horários pontuais de um médico específico.

**Headers:**
```
Authorization: Bearer <token>
```

**Response (200 OK):**
```json
[
  {
    "id_horarios_pontuais": 1,
    "id_medicos": 1,
    "data": "2025-01-15",
    "hora_inicio": "09:00",
    "hora_fim": "12:00"
  }
]
```

---

## 5. Criar Horário Pontual
**Endpoint:** `POST /horarios-pontuais/`

Cria um novo horário pontual para um médico.

**Headers:**
```
Authorization: Bearer <token>
```

**Request Body:**
```json
{
  "id_medicos": 1,
  "data": "2025-01-20",
  "hora_inicio": "14:00",
  "hora_fim": "17:00"
}
```

**Response (201 Created):**
```json
{
  "message": "Horário criado com sucesso.",
  "id_horarios_pontuais": 2
}
```

---

## 6. Remover Horário Pontual
**Endpoint:** `DELETE /horarios-pontuais/:id_horarios_pontuais`

Remove um horário pontual.

**Headers:**
```
Authorization: Bearer <token>
```

**Response (200 OK):**
```json
{
  "message": "Horário removido com sucesso."
}
```

---

## 7. Dias Bloqueados - Listar
**Endpoint:** `GET /dias-bloqueados/`

Lista os dias bloqueados do médico autenticado.

**Headers:**
```
Authorization: Bearer <token>
```

**Response (200 OK):**
```json
[
  {
    "id_dias_bloqueados": 1,
    "id_medicos": 1,
    "data": "2025-01-10",
    "motivo": "Férias"
  }
]
```

---

## 8. Bloquear Dias
**Endpoint:** `POST /dias-bloqueados/`

Bloqueia um dia para o médico autenticado.

**Headers:**
```
Authorization: Bearer <token>
```

**Request Body:**
```json
{
  "id_medicos": 1,
  "data": "2025-02-01",
  "motivo": "Conferência Médica"
}
```

**Response (201 Created):**
```json
{
  "message": "Dia bloqueado com sucesso.",
  "id_dias_bloqueados": 2
}
```

---

## 9. Remover Bloqueio
**Endpoint:** `DELETE /dias-bloqueados/:id_dias_bloqueados`

Remove um bloqueio de dias.

**Headers:**
```
Authorization: Bearer <token>
```

**Response (200 OK):**
```json
{
  "message": "Bloqueio removido com sucesso."
}
```

---

[← Voltar ao Índice](./API.md)
