# QueueCards — Frontend

Interface web do QueueCards, um gerenciador de projetos no estilo Kanban. Construído com React + Vite, Tailwind CSS, Zustand e React Router.

## Tecnologias

- **React 19** — UI declarativa por componentes
- **Vite 8** — bundler e servidor de desenvolvimento
- **Tailwind CSS 4** — estilização utilitária
- **Zustand 5** — gerenciamento de estado global
- **React Router DOM 7** — roteamento client-side
- **Axios** — cliente HTTP com suporte a cookies httpOnly

## Funcionalidades

- **Autenticação** — login e cadastro com JWT via cookie httpOnly
- **Projetos** — criação, edição e exclusão de projetos
- **Board Kanban** — filas e cards com drag-and-drop entre colunas
- **Cards** — título, descrição, prioridade (Baixo / Médio / Alta / Crítico)
- **Prioridades** — badge colorido por nível de criticidade
- **Edição de filas** — modal com lápis para renomear
- **Membros** — convidar colaboradores por e-mail com papel `editor` ou `leitor`
- **Controle de acesso** — leitores não veem botões de edição/exclusão
- **Dark mode** — alternância de tema claro/escuro salva no `localStorage`

## Estrutura

```
src/
├── components/
│   └── Topbar.jsx          # Barra superior com navegação, tema e usuário
├── pages/
│   ├── Login/              # Tela de login com preview do board
│   ├── Register/           # Cadastro com feedback de sucesso
│   ├── Projects/           # Listagem e gestão de projetos
│   └── Board/              # Board Kanban com filas, cards e membros
├── routes/
│   └── AppRoutes.jsx       # Definição de rotas protegidas
├── services/               # Chamadas à API (axios)
│   ├── api.js
│   ├── authService.js
│   ├── projectService.js
│   ├── queueService.js
│   ├── cardService.js
│   ├── priorityService.js
│   └── memberService.js
├── store/                  # Estado global (Zustand)
│   ├── authStore.js
│   ├── boardStore.js
│   ├── projectStore.js
│   └── themeStore.js
└── utils/
    ├── colors.js           # Paleta tema claro
    ├── darkColors.js       # Paleta tema escuro
    └── useColors.js        # Hook reativo que retorna a paleta ativa
```

## Instalação e uso

```bash
# Instalar dependências
npm install

# Iniciar servidor de desenvolvimento
npm run dev

# Build para produção
npm run build
```

## Variáveis de ambiente

Crie um arquivo `.env` na raiz do projeto:

```env
VITE_API_URL=http://localhost:3000
```

> A URL base da API é utilizada pelo cliente Axios em `src/services/api.js`.

## Requisitos

- Node.js 18+
- API do QueueCards rodando (ver `../API/README.md`)
