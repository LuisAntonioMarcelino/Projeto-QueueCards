# QueueCards API

API RESTful para o QueueCards, um gerenciador de projetos inspirado no Trello. Construída com Node.js, Express e MySQL.

---

## Tecnologias

- **Node.js** com ES Modules
- **Express.js**
- **MySQL2**
- **JWT** — autenticação
- **bcrypt** — hash de senhas
- **Winston** — logs estruturados
- **Morgan** — logs HTTP
- **Helmet** — headers de segurança
- **express-rate-limit** — proteção contra força bruta
- **express-validator** — validação de inputs
- **node-cron** — jobs agendados

---

## Pré-requisitos

- Node.js v18+
- MySQL 8+

---

## Configuração

### 1. Clone o repositório e instale as dependências

```bash
npm install
```

### 2. Configure as variáveis de ambiente

Crie um arquivo `.env` na raiz do projeto:

```env
# Banco de dados
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=sua_senha
DB_NAME=queuecards

# Servidor
PORT=3000
NODE_ENV=development

# JWT
JWT_SECRET=gere_uma_chave_forte_com_o_comando_abaixo
JWT_EXPIRES_IN=8h

# CORS
CORS_ORIGIN=http://localhost:5173
```

Para gerar um JWT_SECRET forte:

```bash
node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
```

### 3. Configure o MySQL

O banco de dados e as tabelas são criados automaticamente ao iniciar o servidor. Certifique-se de que o MySQL está rodando antes de iniciar a API.

> **Importante em produção:** Adicione `event_scheduler=ON` no arquivo `my.ini` ou `my.cnf` do MySQL para ativar a limpeza automática de tokens expirados.

### 4. Inicie o servidor

```bash
# Desenvolvimento
npm run dev

# Produção
npm start
```

---

## Arquitetura

A API segue a **Layered Architecture** com as seguintes camadas:

```
routes/         → define os endpoints HTTP
controllers/    → recebe req/res, chama os services
services/       → regras de negócio
repositories/   → queries SQL
middlewares/    → auth, validação, rate limit, logs
config/         → configuração do logger
```

---

## Estrutura do banco de dados

```
users
  └── projects (user_owner)
        ├── project_members
        └── queues
              └── cards

token_blacklist → tokens invalidados pelo logout
```

---

## Endpoints

### Usuários

| Método | Rota | Descrição | Auth |
|--------|------|-----------|------|
| POST | `/users/register` | Cadastrar usuário | Não |
| POST | `/users/login` | Login | Não |
| POST | `/users/logout` | Logout | Sim |

### Projetos

| Método | Rota | Descrição | Auth |
|--------|------|-----------|------|
| GET | `/projects` | Listar projetos do usuário | Sim |
| GET | `/projects/:id` | Buscar projeto por ID | Sim |
| POST | `/projects` | Criar projeto | Sim |
| PUT | `/projects/:id` | Atualizar projeto | Sim |
| DELETE | `/projects/:id` | Deletar projeto | Sim |

### Filas

| Método | Rota | Descrição | Auth |
|--------|------|-----------|------|
| GET | `/queues?project_id=` | Listar filas do projeto | Sim |
| GET | `/queues/:id` | Buscar fila por ID | Sim |
| POST | `/queues` | Criar fila | Sim |
| PUT | `/queues/:id` | Atualizar fila | Sim |
| DELETE | `/queues/:id` | Deletar fila | Sim |

### Cards

| Método | Rota | Descrição | Auth |
|--------|------|-----------|------|
| GET | `/cards?queue_id=` | Listar cards da fila | Sim |
| GET | `/cards/:id` | Buscar card por ID | Sim |
| POST | `/cards` | Criar card | Sim |
| PUT | `/cards/:id` | Atualizar card | Sim |
| DELETE | `/cards/:id` | Deletar card | Sim |

---

## Autenticação

A API utiliza **JWT Bearer Token**. Após o login, inclua o token no header de todas as requisições protegidas:

```
Authorization: Bearer seu_token_aqui
```

O token expira em 8 horas. Após o logout o token é invalidado imediatamente via blacklist.

---

## Segurança

- Rate limiting — 100 req/15min geral, 10 tentativas/15min no login, 5 cadastros/hora
- Payload máximo de 8kb
- CORS restrito à origem configurada no `.env`
- Senhas entre 6 e 60 caracteres com hash bcrypt
- Verificação de dono em cascata — usuário só acessa seus próprios recursos
- Tokens JWT invalidados via blacklist no banco de dados
- Limpeza automática da blacklist via MySQL Event (todo dia às 3h)

---

## Logs

Os logs são salvos em `src/logs/` com rotação diária automática:

- `combined-YYYY-MM-DD.log` — todos os logs, retidos por 90 dias
- `error-YYYY-MM-DD.log` — apenas erros, retidos por 365 dias

Arquivos antigos são comprimidos automaticamente em `.gz`.
