# QueueCards

Ferramenta de gestão ágil inspirada no modelo Kanban, desenvolvida para otimizar a organização de sprints e rotinas Scrum dentro de equipes e empresas.

Com uma interface limpa e intuitiva, o QueueCards permite criar projetos, organizar tarefas em filas personalizadas e acompanhar o progresso dos cards em tempo real — com suporte a colaboração entre membros, níveis de prioridade e controle de acesso por papel.

---

## Funcionalidades

- 📋 **Projetos** — crie e gerencie múltiplos projetos
- 🗂️ **Board Kanban** — filas customizáveis com drag-and-drop
- 🃏 **Cards** — título, descrição e nível de prioridade
- 🔴 **Prioridades** — Baixo, Médio, Alta e Crítico
- 👥 **Membros** — convide colaboradores por e-mail
- 🔐 **Controle de acesso** — papel Editor (leitura e escrita) ou Leitor (somente leitura)
- 🌙 **Dark mode** — alternância de tema claro e escuro
- 🔒 **Autenticação** — JWT via cookie httpOnly com blacklist de tokens

---

## Estrutura do repositório

```
queuecards/
├── API/     → Back-end: Node.js + Express + MySQL
└── Front/   → Front-end: React + Vite + Tailwind + Zustand
```

Cada pasta possui seu próprio `README.md` com instruções detalhadas de instalação e configuração.

---

## Stack

| Camada | Tecnologias |
|---|---|
| Front-end | React 19, Vite, Tailwind CSS, Zustand, React Router |
| Back-end | Node.js, Express.js, MySQL2, JWT, bcrypt |
| Segurança | Rate limiting, Helmet, CORS, token blacklist |

---

## Como rodar localmente

### Pré-requisitos

- Node.js 18+
- MySQL 8+

### 1. Clone o repositório

```bash
git clone https://github.com/LuisAntonioMarcelino/queuecards.git
cd queuecards
```

### 2. Configure e inicie a API

```bash
cd API
cp .env.example .env   # preencha as variáveis
npm install
npm run dev
```

### 3. Configure e inicie o Front

```bash
cd ../Front
cp .env.example .env   # preencha as variáveis
npm install
npm run dev
```

> Acesse em `http://localhost:5173`

---

## Variáveis de ambiente

### API — `.env.example`

```env
DB_HOST=localhost
DB_PORT=3306
DB_USER=
DB_PASSWORD=
DB_NAME=queuecards

PORT=3000
NODE_ENV=development

JWT_SECRET=
JWT_EXPIRES_IN=2h

CORS_ORIGIN=http://localhost:5173

SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=
SMTP_PASS=
SMTP_FROM=
```

Para gerar um `JWT_SECRET` seguro:

```bash
node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
```

### Front — `.env.example`

```env
VITE_API_URL=http://localhost:3000
```

---

## Controle de acesso

| Papel | Visualizar | Criar / Editar | Excluir | Gerenciar membros |
|---|:---:|:---:|:---:|:---:|
| **Dono** | ✅ | ✅ | ✅ | ✅ |
| **Editor** | ✅ | ✅ | ✅ | ❌ |
| **Leitor** | ✅ | ❌ | ❌ | ❌ |

---

## Contribuindo

Contribuições são bem-vindas! Para contribuir:

1. Faça um fork do projeto
2. Crie uma branch para sua feature (`git checkout -b feature/minha-feature`)
3. Commit suas alterações (`git commit -m 'feat: minha feature'`)
4. Envie para a branch (`git push origin feature/minha-feature`)
5. Abra um Pull Request

---

## Autor

Feito por [LuisAntonioMarcelino](https://github.com/LuisAntonioMarcelino)

---

## Licença

MIT
