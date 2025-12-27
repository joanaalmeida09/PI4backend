# 👥 Pacientes

**Base URL:** `https://pi4backend.onrender.com`

⚠️ **Restrição:** Apenas utilizadores com role **2 (Gestor)** podem aceder a estes endpoints.

---

## 1. Listar Todos os Pacientes
**Endpoint:** `GET /pacientes/`

Lista todos os pacientes registados.

**Headers:**
```
Authorization: Bearer <token>
```

**Response (200 OK):**
```json
{
  "pacientes": [
    {
      "id_perfis": 1,
      "nome": "João Silva"
    },
    {
      "id_perfis": 2,
      "nome": "Maria Santos"
    }
  ]
}
```

**Response (401 Unauthorized):**
```json
{
  "message": "Token em falta."
}
```

---

## 2. Pesquisar Pacientes
**Endpoint:** `GET /pacientes/pesquisar`

Pesquisa pacientes por nome.

**Headers:**
```
Authorization: Bearer <token>
```

**Query Parameters:**
- `query` (opcional): Nome do paciente a pesquisar

**Response (200 OK):**
```json
[
  {
    "id_perfis": 1,
    "nome": "João Silva",
    "Utilizador": {
      "email": "joao@example.com"
    }
  }
]
```

---

## 3. Criar Paciente
**Endpoint:** `POST /pacientes/criar`

Cria um novo paciente e envia email com credenciais temporárias.

**Headers:**
```
Authorization: Bearer <token>
```

**Request Body:**
```json
{
  "email": "newpaciente@example.com",
  "nome": "Maria Santos",
  "n_utente": "987654321",
  "data_nasc": "1992-03-20",
  "contacto_tel": "912345678",
  "profissao": "Professora",
  "morada": "Rua A, nº 10",
  "cod_postal": "1000-001",
  "nif": "123456789",
  "id_generos": 2,
  "id_estados_civis": 1,
  "id_subsistemas_saude": 1
}
```

**Response (201 Created):**
```json
{
  "message": "Paciente criado e email enviado com sucesso."
}
```

**Notas:**
- Password temporária é gerada automaticamente e enviada por email
- Paciente deve alterar password no primeiro login
- Consentimento é criado automaticamente com estado "em_falta"

**Response (400 Bad Request):**
```json
{
  "message": "Email e nome são obrigatórios."
}
```

**Response (409 Conflict):**
```json
{
  "message": "Já existe um utilizador com este email."
}
```

---

## 4. Editar Perfil Completo
**Endpoint:** `PUT /pacientes/:id_perfis`

Edita o perfil completo de um paciente. Apenas os campos enviados são atualizados.

**Headers:**
```
Authorization: Bearer <token>
```

**Request Body (exemplo):**
```json
{
  "nome": "João Silva Santos",
  "data_nasc": "1990-05-15",
  "contacto_tel": "918765432",
  "profissao": "Engenheiro",
  "morada": "Rua B, nº 20",
  "cod_postal": "4000-001",
  "nif": "123456789",
  "id_generos": 1,
  "id_estados_civis": 2,
  "id_subsistemas_saude": 1,
  "historico_dentario": "Sem problemas",
  "historico_medico": "Hipertensão controlada",
  "habitos_vida": "Exercício regular",
  "plano_tratamento": "Acompanhamento trimestral",
  "notas": "Paciente com boa adesão ao tratamento"
}
```

**Response (200 OK):**
```json
{
  "message": "Perfil atualizado com sucesso.",
  "perfil": {
    "id_perfis": 1,
    "nome": "João Silva Santos",
    ...
  }
}
```

---

## 5. Atualizar Notas do Paciente
**Endpoint:** `PUT /pacientes/:id_perfis/notas`

Atualiza apenas as notas do paciente.

**Headers:**
```
Authorization: Bearer <token>
```

**Request Body:**
```json
{
  "notas": "Paciente apresenta boa adesão ao plano de tratamento. Próxima consulta em 3 meses."
}
```

**Response (200 OK):**
```json
{
  "message": "Notas atualizadas com sucesso.",
  "notas": "Paciente apresenta boa adesão ao plano de tratamento. Próxima consulta em 3 meses."
}
```

**Response (404 Not Found):**
```json
{
  "message": "Perfil não encontrado."
}
```

---

## Campos Disponíveis no Perfil

| Campo | Tipo | Descrição |
|-------|------|-----------|
| `nome` | string | Nome completo do paciente |
| `data_nasc` | date | Data de nascimento (YYYY-MM-DD) |
| `contacto_tel` | string | Número de telefone |
| `profissao` | string | Profissão do paciente |
| `morada` | string | Morada de residência |
| `cod_postal` | string | Código postal |
| `nif` | string | Número de Identificação Fiscal |
| `n_utente` | string | Número de utente SNS |
| `id_generos` | integer | ID do género |
| `id_estados_civis` | integer | ID do estado civil |
| `id_subsistemas_saude` | integer | ID do subsistema de saúde |
| `historico_dentario` | text | Histórico dentário em texto livre |
| `historico_medico` | text | Histórico médico em texto livre |
| `habitos_vida` | text | Hábitos e estilos de vida |
| `plano_tratamento` | text | Plano de tratamento |
| `notas` | text | Notas clínicas |
| `ativo` | boolean | Status do paciente |

---

[← Voltar ao Índice](./API.md)
