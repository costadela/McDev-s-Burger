# 🍔 McDev's Burger

🔗 **Acesse:** [burger.vitorcostadela.com](https://burger.vitorcostadela.com) · 🚧 *Em desenvolvimento ativo*

> Sistema web para uma hamburgueria, desenvolvido como projeto prático de aprendizado Full Stack: do banco de dados ao servidor em produção.

O **McDev's Burger** conecta uma interface em React a uma **API própria** em Node.js e a um banco **PostgreSQL**, com cadastro e login de usuários, cardápio vindo do banco e área de administração.

O projeto também é o meu laboratório de **segurança** e **infraestrutura**: a aplicação roda num servidor que eu mesmo configurei e protegi.

---

## 📌 Status do projeto

| Funcionalidade | Status |
| --- | --- |
| Cadastro de usuários com validações | ✅ Pronto |
| Login e logout com JWT em cookie seguro | ✅ Pronto |
| Sessão do usuário (`/me`) | ✅ Pronto |
| Cardápio vindo do banco de dados | ✅ Pronto |
| Controle de acesso de administrador | ✅ Pronto |
| Proteção contra força bruta (rate limit) | ✅ Pronto |
| Modelagem de pedidos no banco (`Order` / `OrderItem`) | ✅ Pronto |
| Rotas de pedidos (criar e listar) | 🚧 Em andamento |
| Painel de administração (cardápio e pedidos) | 🚧 Em andamento |
| Testes automatizados | 📋 Planejado |

---

## 🚀 Tecnologias

**Front-end**
- React 19 + TypeScript
- Vite
- Tailwind CSS 4
- React Router 7

**Back-end**
- Node.js 24 (TypeScript executado nativamente)
- Express 5
- Prisma 7 (ORM) + PostgreSQL
- bcrypt, JSON Web Token, express-rate-limit

**Infraestrutura**
- VPS Linux (Ubuntu) configurada do zero
- Coolify + Docker (deploy e containers)
- Traefik (proxy reverso e certificados HTTPS)
- Cloudflare (DNS, proxy e SSL de ponta a ponta)

---

## 🔐 Segurança

Segurança foi tratada como requisito desde o início, e não como etapa final:

- **Senhas com hash (bcrypt):** nenhuma senha é salva em texto puro
- **Regras de senha:** mínimo de 8 caracteres, bloqueio de senhas comuns e limite de 72 bytes (limite real do bcrypt)
- **Token em cookie `httpOnly` + `sameSite: strict`:** o JavaScript da página não consegue ler o token, o que reduz o risco de roubo de sessão por XSS
- **Cookie `secure` em produção:** o token só trafega por HTTPS
- **Mensagem genérica no login:** "e-mail ou senha inválidos", para não revelar quais e-mails estão cadastrados
- **Rate limit:** 5 tentativas de login erradas a cada 15 minutos e 5 cadastros por hora, por IP
- **IP real atrás de proxies:** configuração de `trust proxy` de acordo com a cadeia Cloudflare → Traefik → Express, para que o rate limit funcione por visitante, e não por proxy
- **Permissão de administrador conferida no banco:** se um usuário perder o acesso de admin, a mudança vale na hora, mesmo com um token antigo
- **CORS restrito** ao endereço do front-end
- **Segredos só em variáveis de ambiente:** `.env` fora do repositório, com um `.env.example` documentado
- **Banco sem acesso público:** em produção, o PostgreSQL só é acessível pela rede interna dos containers

---

## 🛠️ Arquitetura

```text
McDevs-Burger/
├── frontend/          # Interface em React (Vite + Tailwind)
│   └── src/
│       ├── pages/     # Home, Menu, Login, Cadastro e área admin
│       ├── components/
│       └── contexts/  # Estado do usuário logado
├── backend/           # API REST em Node.js + Express
│   ├── prisma/
│   │   ├── schema.prisma   # Modelagem do banco
│   │   ├── migrations/     # Histórico versionado do banco
│   │   └── seed.ts         # Produtos iniciais do cardápio
│   └── src/
│       ├── controller/     # Regras de cada rota
│       ├── middleware/     # Autenticação, admin e rate limit
│       └── routes.ts
└── README.md
```

**Em produção:**

```text
Visitante → Cloudflare (DNS, proxy, SSL) → VPS → Traefik ─┬→ Front-end (Nginx)
                                                           └→ API (Express) → PostgreSQL (rede interna)
```

### Modelo de dados

| Tabela | O que guarda |
| --- | --- |
| `User` | Usuários, com senha em hash e indicação de administrador |
| `Product` | Itens do cardápio, com preço em `Decimal` (sem erros de arredondamento) |
| `Order` | O pedido: quem pediu, total e status |
| `OrderItem` | Cada item do pedido, com o preço **no momento da compra** |

---

## 🔌 Rotas da API

| Método | Rota | Acesso | Descrição |
| --- | --- | --- | --- |
| `POST` | `/cadastro` | Público (com rate limit) | Cria uma conta |
| `POST` | `/login` | Público (com rate limit) | Autentica e grava o token no cookie |
| `GET` | `/me` | Logado | Retorna o usuário da sessão |
| `POST` | `/logout` | Logado | Encerra a sessão |
| `GET` | `/products` | Público | Lista o cardápio disponível |

---

## 🗺️ Próximos passos

- [ ] Exclusão de produtos pelo painel administrativo (rota protegida para admin)
- [ ] Carrinho de compras (modelagem, API por usuário autenticado e estado global no front)
- [ ] Checkout: criação de pedidos a partir do carrinho
- [ ] Painel admin de pedidos conectado ao banco (hoje usa dados de exemplo)
- [ ] Proteção das rotas de admin no front-end
- [ ] Testes automatizados da API
- [ ] Deploy automático a cada push

---

## ▶️ Como rodar localmente

**Pré-requisitos:** Node.js 24+ e um PostgreSQL rodando na sua máquina.

### Back-end

```bash
cd backend
npm install
cp .env.example .env        # preencha com os dados do seu banco local
npx prisma migrate dev      # cria as tabelas
node prisma/seed.ts         # cadastra os produtos do cardápio
npm run dev
```

### Front-end

```bash
cd frontend
npm install
npm run dev
```

O front roda em `http://localhost:5173` e a API em `http://localhost:3000`.

---

Desenvolvido por **Vitor Costadela** 