# 📖 Dados de Referência

**Base URL:** `https://pi4backend.onrender.com`

Endpoints para aceder a dados de referência e configuração do sistema.

---

## 1. Géneros
**Endpoint:** `GET /generos/`

Lista todos os géneros disponíveis.

**Response (200 OK):**
```json
{
  "generos": [
    {
      "id_generos": 1,
      "nome": "Masculino"
    },
    {
      "id_generos": 2,
      "nome": "Feminino"
    },
    {
      "id_generos": 3,
      "nome": "Outro"
    }
  ]
}
```

---

## 2. Estados Civis
**Endpoint:** `GET /estados-civis/`

Lista todos os estados civis disponíveis.

**Response (200 OK):**
```json
[
  {
    "id_estados_civis": 1,
    "nome": "Solteiro"
  },
  {
    "id_estados_civis": 2,
    "nome": "Casado"
  },
  {
    "id_estados_civis": 3,
    "nome": "Divorciado"
  },
  {
    "id_estados_civis": 4,
    "nome": "Viúvo"
  }
]
```

---

## 3. Hábitos e Estilos de Vida
**Endpoint:** `GET /habitos/:id_perfis`

Lista os hábitos e estilos de vida de um paciente específico.

**Headers:**
```
Authorization: Bearer <token>
```

**Response (200 OK):**
```json
{
  "id_habitos": 1,
  "id_perfis": 1,
  "tabagismo": "Sim",
  "consumo_alcool": "Não",
  "exercicio_fisico": "Sim",
  "criado_em": "2025-01-10T08:30:00"
}
```

---

## 4. Subsistemas de Saúde
**Endpoint:** `GET /subsistemas-saude/`

Lista os subsistemas de saúde disponíveis.

**Response (200 OK):**
```json
[
  {
    "id_subsistemas_saude": 1,
    "nome": "SNS"
  },
  {
    "id_subsistemas_saude": 2,
    "nome": "Privado"
  },
  {
    "id_subsistemas_saude": 3,
    "nome": "Subsistema de Saúde Militar"
  }
]
```

---

## 5. Especialidades
**Endpoint:** `GET /especialidades/`

Lista as especialidades médicas disponíveis.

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
  },
  {
    "id_especialidades": 3,
    "nome": "Dentologia"
  }
]
```

---

## 6. Tipos de Consulta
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

## 7. Tipos de Marcação
**Endpoint:** `GET /tipo-marcacao/`

Lista todos os tipos de marcação disponíveis.

**Headers:**
```
Authorization: Bearer <token>
```

**Response (200 OK):**
```json
[
  {
    "id_tipo_marcacao": 1,
    "designacao": "Consulta"
  },
  {
    "id_tipo_marcacao": 2,
    "designacao": "Exame"
  }
]
```

---

## 8. Tipos de Documentos
**Endpoint:** `GET /tipos-documentos/`

Lista os tipos de documentos que podem ser armazenados.

**Response (200 OK):**
```json
{
  "tipos": [
    {
      "id_tipo_documentos": 1,
      "nome": "Prescrição"
    },
    {
      "id_tipo_documentos": 2,
      "nome": "Resultado de Exame"
    },
    {
      "id_tipo_documentos": 3,
      "nome": "Relatório"
    }
  ]
}
```

---

## 9. Tipos de Notificações
**Endpoint:** `GET /tipos-notificacoes/`

Lista os tipos de notificações disponíveis.

**Response (200 OK):**
```json
{
  "tipos": [
    {
      "id_tipo_notificacoes": 1,
      "nome": "Email"
    },
    {
      "id_tipo_notificacoes": 2,
      "nome": "SMS"
    },
    {
      "id_tipo_notificacoes": 3,
      "nome": "Push"
    }
  ]
}
```

---

## Notificações

### 10. Listar Notificações - Paciente
**Endpoint:** `GET /notificacoes/paciente`

Lista as notificações do paciente autenticado.

**Headers:**
```
Authorization: Bearer <token>
```

**Restrição:** Apenas **role 1 (Paciente)**

**Response (200 OK):**
```json
[
  {
    "id_notificacoes": 1,
    "id_perfis": 1,
    "id_tipo_notificacoes": 2,
    "designacao": "Marcação de Consulta",
    "descricao": "A sua consulta foi marcada para 15/01/2025 às 10:00",
    "data_criacao": "2025-01-10T08:30:00",
    "lida": false
  }
]
```

---

### 11. Listar Notificações - Gestor
**Endpoint:** `GET /notificacoes/gestor`

Lista as notificações do gestor autenticado.

**Headers:**
```
Authorization: Bearer <token>
```

**Restrição:** Apenas **role 2 (Gestor)**

**Response (200 OK):**
```json
[
  {
    "id_notificacoes": 1,
    "id_utilizadores": 3,
    "id_tipo_notificacoes": 2,
    "designacao": "Marcação de Consulta (Gestor)",
    "descricao": "Foi marcada uma consulta para o paciente ID 1.",
    "data_criacao": "2025-01-10T08:30:00",
    "lida": false
  }
]
```

---

## Consentimentos

### 12. Listar Consentimentos
**Endpoint:** `GET /consentimentos/`

Lista todos os consentimentos (apenas **role 2 (Gestor)**).

**Headers:**
```
Authorization: Bearer <token>
```

**Response (200 OK):**
```json
[
  {
    "id_consentimentos": 1,
    "id_perfis": 1,
    "estado": "em_falta",
    "data_criacao": "2025-01-10",
    "ficheiro_assinado": null
  }
]
```

---

### 13. Criar Consentimento
**Endpoint:** `POST /consentimentos/:id_perfis`

Cria um novo consentimento para um paciente.

**Headers:**
```
Authorization: Bearer <token>
```

**Request Body:**
```json
{}
```

**Response (201 Created):**
```json
{
  "message": "Consentimento criado com sucesso.",
  "id_consentimentos": 2
}
```

---

### 14. Assinar Consentimento
**Endpoint:** `PUT /consentimentos/:id_perfis/assinar`

Marca um consentimento como assinado (sem autenticação necessária).

**Request Body:**
```json
{}
```

**Response (200 OK):**
```json
{
  "message": "Consentimento assinado com sucesso."
}
```

---

### 15. Download do Modelo de Consentimento
**Endpoint:** `GET /consentimentos/:id_perfis/modelo`

Descarrega o modelo de consentimento PDF.

**Headers:**
```
Authorization: Bearer <token>
```

**Response:** Ficheiro PDF

---

### 16. Ver Documento Assinado
**Endpoint:** `GET /consentimentos/:id_perfis/documento`

Obtém o documento de consentimento assinado.

**Headers:**
```
Authorization: Bearer <token>
```

**Response (200 OK):**
```json
{
  "id_consentimentos": 1,
  "id_perfis": 1,
  "estado": "assinado",
  "ficheiro_assinado": "base64_encoded_pdf",
  "data_assinatura": "2025-01-15T10:30:00"
}
```

---

### 17. Upload de Ficheiro Assinado
**Endpoint:** `PUT /consentimentos/:id_perfis/upload`

Upload do ficheiro de consentimento assinado.

**Headers:**
```
Authorization: Bearer <token>
Content-Type: multipart/form-data
```

**Request Body:**
```
ficheiro: <file>
```

**Response (200 OK):**
```json
{
  "message": "Ficheiro de consentimento carregado com sucesso."
}
```

---

## Parentesco

### 18. Listar Tipos de Parentesco
**Endpoint:** `GET /dependentes/:id_perfis`

Lista os dependentes de um paciente (com suas relações de parentesco).

**Headers:**
```
Authorization: Bearer <token>
```

**Response (200 OK):**
```json
{
  "dependentes": [
    {
      "id_perfis": 2,
      "nome": "João Silva",
      "data_nasc": "2015-03-20",
      "Parentesco": {
        "designacao": "Filho/Filha"
      }
    },
    {
      "id_perfis": 3,
      "nome": "Maria Silva",
      "data_nasc": "2018-07-10",
      "Parentesco": {
        "designacao": "Filho/Filha"
      }
    }
  ]
}
```

---

### Tipos de Parentesco Disponíveis
```json
[
  {
    "id_parentesco": 1,
    "designacao": "Pai/Mãe"
  },
  {
    "id_parentesco": 2,
    "designacao": "Filho/Filha"
  },
  {
    "id_parentesco": 3,
    "designacao": "Cônjuge"
  },
  {
    "id_parentesco": 4,
    "designacao": "Irmão/Irmã"
  }
]
```

---

[← Voltar ao Índice](./API.md)
