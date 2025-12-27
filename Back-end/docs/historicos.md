# 📋 Históricos

**Base URL:** `https://pi4backend.onrender.com`

---

## Histórico Médico

### 1. Obter Histórico Médico
**Endpoint:** `GET /historico-medico/:id_perfis`

Obtém o histórico médico de um paciente.

**Headers:**
```
Authorization: Bearer <token>
```

**Response (200 OK):**
```json
{
  "id_historicos_medicos": 1,
  "id_perfis": 1,
  "condicao": "Hipertensão",
  "data_diagnostico": "2020-05-10",
  "status": "Ativo",
  "medicacao": "Lisinopril 10mg",
  "notas": "Pressão controlada com medicação"
}
```

---

### 2. Criar ou Atualizar Histórico Médico
**Endpoint:** `POST /historico-medico/:id_perfis`

Cria ou atualiza o histórico médico de um paciente.

**Headers:**
```
Authorization: Bearer <token>
```

**Request Body:**
```json
{
  "condicao": "Diabetes Tipo 2",
  "data_diagnostico": "2022-03-15",
  "status": "Ativo",
  "medicacao": "Metformina 500mg",
  "notas": "Glicose controlada, fazer monitorização trimestral"
}
```

**Response (201 Created ou 200 OK):**
```json
{
  "message": "Histórico médico registado com sucesso.",
  "historico": {
    "id_historicos_medicos": 2,
    "id_perfis": 1,
    "condicao": "Diabetes Tipo 2",
    "data_diagnostico": "2022-03-15",
    "status": "Ativo",
    "medicacao": "Metformina 500mg",
    "notas": "Glicose controlada"
  }
}
```

---

## Histórico Dentário

### 3. Obter Histórico Dentário
**Endpoint:** `GET /historico-dentario/:id_perfis`

Obtém o histórico dentário de um paciente.

**Headers:**
```
Authorization: Bearer <token>
```

**Response (200 OK):**
```json
{
  "id_historicos_dentario": 1,
  "id_perfis": 1,
  "observacoes": "Histórico de cáries, requer tratamento preventivo regular",
  "ficheiro_consentimento": "base64_encoded_pdf",
  "data_criacao": "2024-11-20"
}
```

---

### 4. Criar ou Atualizar Histórico Dentário
**Endpoint:** `POST /historico-dentario/:id_perfis`

Cria ou atualiza o histórico dentário de um paciente.

**Headers:**
```
Authorization: Bearer <token>
Content-Type: multipart/form-data
```

**Request Body:**
```
observacoes: "Histórico de cáries, requer tratamento preventivo"
ficheiro_consentimento: <file>
```

**Response (201 Created ou 200 OK):**
```json
{
  "message": "Histórico dentário registado com sucesso."
}
```

---

## Planos de Tratamento

### 5. Listar Planos de Tratamento - Médico
**Endpoint:** `GET /planos-tratamento/medico`

Lista os planos de tratamento criados pelo médico autenticado.

**Headers:**
```
Authorization: Bearer <token>
```

**Response (200 OK):**
```json
[
  {
    "id_planos_tratamento": 1,
    "id_perfis": 1,
    "id_medicos": 2,
    "descricao": "Tratamento de cáries múltiplas",
    "ficheiro_url": "base64_encoded_pdf",
    "data_criacao": "2025-01-10"
  }
]
```

---

### 6. Listar Planos de Tratamento - Paciente
**Endpoint:** `GET /planos-tratamento/paciente/:id_perfis`

Lista os planos de tratamento de um paciente específico.

**Headers:**
```
Authorization: Bearer <token>
```

**Response (200 OK):**
```json
[
  {
    "id_planos_tratamento": 1,
    "id_perfis": 1,
    "id_medicos": 2,
    "descricao": "Tratamento de cáries múltiplas",
    "ficheiro_url": "base64_encoded_pdf",
    "data_criacao": "2025-01-10"
  }
]
```

---

### 7. Obter Plano de Tratamento Específico
**Endpoint:** `GET /planos-tratamento/:id_planos_tratamento`

Obtém detalhes de um plano de tratamento específico.

**Headers:**
```
Authorization: Bearer <token>
```

**Response (200 OK):**
```json
{
  "id_planos_tratamento": 1,
  "id_perfis": 1,
  "id_medicos": 2,
  "descricao": "Tratamento de cáries múltiplas",
  "ficheiro_url": "base64_encoded_pdf",
  "data_criacao": "2025-01-10"
}
```

---

### 8. Criar Plano de Tratamento
**Endpoint:** `POST /planos-tratamento/:id_perfis`

Cria um novo plano de tratamento para um paciente.

**Headers:**
```
Authorization: Bearer <token>
Content-Type: multipart/form-data
```

**Request Body:**
```
descricao: "Tratamento de periodontite com limpeza profunda e terapia"
ficheiro_url: <file>
```

**Response (201 Created):**
```json
{
  "message": "Plano de tratamento criado com sucesso.",
  "plano": {
    "id_planos_tratamento": 2,
    "id_perfis": 1,
    "descricao": "Tratamento de periodontite"
  }
}
```

---

### 9. Atualizar Plano de Tratamento
**Endpoint:** `PUT /planos-tratamento/:id_planos_tratamento`

Edita um plano de tratamento existente.

**Headers:**
```
Authorization: Bearer <token>
Content-Type: multipart/form-data
```

**Request Body:**
```
descricao: "Tratamento de periodontite - fase 2"
ficheiro_url: <file> (opcional)
```

**Response (200 OK):**
```json
{
  "message": "Plano de tratamento atualizado com sucesso."
}
```

---

### 10. Eliminar Plano de Tratamento
**Endpoint:** `DELETE /planos-tratamento/:id_planos_tratamento`

Remove um plano de tratamento.

**Headers:**
```
Authorization: Bearer <token>
```

**Response (200 OK):**
```json
{
  "message": "Plano de tratamento eliminado com sucesso."
}
```

---

[← Voltar ao Índice](./API.md)
