# 📅 Marcações e Consultas

**Base URL:** `https://pi4backend.onrender.com`

---

## Agenda

### 1. Agenda Mensal
**Endpoint:** `GET /agenda/mensal`

Retorna resumo da agenda de um mês (para calendário).

**Headers:**
```
Authorization: Bearer <token>
```

**Query Parameters:**
- `ano` (obrigatório): Ano (ex: 2025)
- `mes` (obrigatório): Mês (ex: 01)
- `id_medicos` (opcional): Filtrar por médico

**Response (200 OK):**
```json
[
  {
    "data": "2025-01-15",
    "total_consultas": 3,
    "ocupacao": "media",
    "bloqueado": false
  },
  {
    "data": "2025-01-16",
    "total_consultas": 0,
    "ocupacao": "livre",
    "bloqueado": true
  }
]
```

**Notas:**
- `ocupacao`: "livre" (0), "baixa" (1-5), "media" (6-10), "cheia" (>10)
- `bloqueado`: Se o dia está bloqueado para o médico

---

### 2. Agenda Semanal
**Endpoint:** `GET /agenda/semanal`

Retorna todas as consultas de um período (semana).

**Headers:**
```
Authorization: Bearer <token>
```

**Query Parameters:**
- `inicio` (obrigatório): Data inicial (YYYY-MM-DD)
- `fim` (obrigatório): Data final (YYYY-MM-DD)
- `id_medicos` (opcional): Filtrar por médico

**Response (200 OK):**
```json
[
  {
    "id_consultas": 1,
    "id_perfis": 1,
    "id_medicos": 2,
    "data_consulta": "2025-01-15",
    "horario_inicio": "10:00",
    "horario_fim": "10:30",
    "observacoes": "Consulta de rotina",
    "estado": "confirmada",
    "id_tipo_marcacao": 1,
    "id_tipo_consultas": 1
  }
]
```

---

### 3. Consultas de um Dia
**Endpoint:** `GET /agenda/dia`

Retorna todas as consultas de um dia específico.

**Headers:**
```
Authorization: Bearer <token>
```

**Query Parameters:**
- `data` (obrigatório): Data (YYYY-MM-DD)
- `id_medicos` (opcional): Filtrar por médico

**Response (200 OK):**
```json
[
  {
    "id_consultas": 1,
    "id_perfis": 1,
    "id_medicos": 2,
    "data_consulta": "2025-01-15",
    "horario_inicio": "10:00",
    "horario_fim": "10:30"
  }
]
```

---

### 4. Verificar Dia Bloqueado
**Endpoint:** `GET /agenda/bloqueado`

Verifica se um dia está bloqueado para um médico.

**Headers:**
```
Authorization: Bearer <token>
```

**Query Parameters:**
- `data` (obrigatório): Data (YYYY-MM-DD)
- `id_medicos` (opcional): ID do médico

**Response (200 OK):**
```json
{
  "bloqueado": true,
  "motivo": "Conferência Médica"
}
```

---

### 5. Horários Pontuais do Dia
**Endpoint:** `GET /agenda/horarios-pontuais`

Lista os horários pontuais de um médico num dia específico.

**Headers:**
```
Authorization: Bearer <token>
```

**Query Parameters:**
- `data` (obrigatório): Data (YYYY-MM-DD)
- `id_medicos` (opcional): ID do médico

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

## Consultas

### 6. Listar Consultas - Paciente
**Endpoint:** `GET /consultas/paciente`

Lista todas as consultas do paciente autenticado.

**Headers:**
```
Authorization: Bearer <token>
```

**Restrição:** Apenas utilizadores com **role 1 (Paciente)** podem aceder.

**Response (200 OK):**
```json
[
  {
    "id_consultas": 1,
    "id_perfis": 1,
    "id_medicos": 2,
    "data_consulta": "2025-01-15",
    "horario_inicio": "10:00",
    "horario_fim": "10:30",
    "observacoes": "Consulta de rotina",
    "estado": "confirmada",
    "id_tipo_consultas": 1
  }
]
```

---

### 7. Listar Todas as Consultas
**Endpoint:** `GET /consultas/todas`

Lista todas as consultas do sistema (apenas **role 2 (Gestor)**).

**Headers:**
```
Authorization: Bearer <token>
```

**Response (200 OK):**
```json
[
  {
    "id_consultas": 1,
    "id_perfis": 1,
    "id_medicos": 2,
    "data_consulta": "2025-01-15",
    "horario_inicio": "10:00",
    "horario_fim": "10:30",
    "observacoes": "Consulta de rotina",
    "estado": "confirmada"
  }
]
```

---

### 8. Listar Consultas por Médico
**Endpoint:** `GET /consultas/medico/:id_medicos`

Lista todas as consultas de um médico específico (apenas **role 2 (Gestor)**).

**Headers:**
```
Authorization: Bearer <token>
```

**Response (200 OK):**
```json
[
  {
    "id_consultas": 1,
    "id_perfis": 1,
    "id_medicos": 2,
    "data_consulta": "2025-01-15",
    "horario_inicio": "10:00",
    "horario_fim": "10:30",
    "observacoes": "Consulta de rotina",
    "estado": "confirmada"
  }
]
```

---

### 9. Criar Consulta
**Endpoint:** `POST /consultas/criar`

Cria uma nova consulta (apenas **role 2 (Gestor)**).

**Headers:**
```
Authorization: Bearer <token>
```

**Request Body:**
```json
{
  "id_perfis": 1,
  "id_medicos": 2,
  "id_tipo_marcacao": 1,
  "id_tipo_consultas": 1,
  "data_consulta": "2025-01-20",
  "horario_inicio": "14:00",
  "horario_fim": "14:30",
  "observacoes": "Consulta de seguimento"
}
```

**Response (201 Created):**
```json
{
  "message": "Consulta criada com sucesso!",
  "consulta": {
    "id_consultas": 2,
    "id_perfis": 1,
    "id_medicos": 2,
    "data_consulta": "2025-01-20",
    "horario_inicio": "14:00",
    "horario_fim": "14:30",
    "estado": "confirmada"
  }
}
```

**Notas:**
- Notificações são criadas automaticamente para o paciente e gestor
- Se o dia está bloqueado, valida se existe horário pontual para essa data/hora

**Response (400 Bad Request):**
```json
{
  "message": "Este dia está bloqueado para este médico."
}
```

---

### 10. Editar Consulta
**Endpoint:** `PUT /consultas/editar/:id_consultas`

Edita uma consulta existente (apenas **role 2 (Gestor)**).

**Headers:**
```
Authorization: Bearer <token>
```

**Request Body:**
```json
{
  "data_consulta": "2025-01-22",
  "horario_inicio": "11:00",
  "horario_fim": "11:30",
  "observacoes": "Consulta de seguimento urgente"
}
```

**Response (200 OK):**
```json
{
  "message": "Consulta atualizada com sucesso!"
}
```

---

### 11. Cancelar Consulta
**Endpoint:** `PUT /consultas/cancelar/:id_consultas`

Cancela uma consulta (apenas **role 2 (Gestor)**).

**Headers:**
```
Authorization: Bearer <token>
```

**Response (200 OK):**
```json
{
  "message": "Consulta cancelada com sucesso!"
}
```

---

### 12. Documentos da Consulta
**Endpoint:** `GET /consultas/:id_consultas/documentos`

Lista todos os documentos associados a uma consulta (paciente e gestor).

**Headers:**
```
Authorization: Bearer <token>
```

**Response (200 OK):**
```json
[
  {
    "id_documentos": 1,
    "id_consultas": 1,
    "nome": "Prescrição_2025_01_15.pdf",
    "descricao": "Prescrição de medicação",
    "data_criacao": "2025-01-15",
    "arquivo": "base64_encoded_file"
  }
]
```

---

### 13. Criar Declaração (Documento)
**Endpoint:** `POST /consultas/:id_consultas/declaracoes`

Carrega uma declaração/documento para uma consulta (apenas **role 2 (Gestor)**).

**Headers:**
```
Authorization: Bearer <token>
Content-Type: multipart/form-data
```

**Request Body:**
```
ficheiro: <file>
```

**Response (201 Created):**
```json
{
  "message": "Declaração criada com sucesso.",
  "documento": {
    "id_documentos": 1,
    "id_consultas": 1
  }
}
```

---

## Dados de Referência

### 14. Tipos de Consulta
**Endpoint:** `GET /tipos-consulta/`

Lista todos os tipos de consulta disponíveis.

**Response (200 OK):**
```json
[
  {
    "id_tipos_consultas": 1,
    "nome": "Presencial"
  },
  {
    "id_tipos_consultas": 2,
    "nome": "Teleconsulta"
  }
]
```

---

### 15. Tipos de Marcação
**Endpoint:** `GET /tipo-marcacao/`

Lista todos os tipos de marcação disponíveis.

**Response (200 OK):**
```json
[
  {
    "id_tipo_marcacao": 1,
    "nome": "Consulta"
  },
  {
    "id_tipo_marcacao": 2,
    "nome": "Exame"
  }
]
```

---

[← Voltar ao Índice](./API.md)
