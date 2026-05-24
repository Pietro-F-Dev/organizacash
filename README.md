# OrganizaCash

> Aplicação de controle financeiro para freelancers e autônomos.
> Vite · React 18 · TypeScript · Styled Components · Recharts · Firebase Auth.

![Stack](https://img.shields.io/badge/Vite-5-646CFF?style=flat-square)
![React](https://img.shields.io/badge/React-18.3-61DAFB?style=flat-square)
![TypeScript](https://img.shields.io/badge/TS-5.6-3178C6?style=flat-square)

---

## ✨ Funcionalidades

- 🎯 **Dashboard** com KPIs, fluxo de caixa, donut de categorias e tabela de transações recentes
- 📋 **Transações** com filtros, busca, ordenação e modal de criação
- 📊 **Relatórios** com gráficos de área, barras e donut + resumo por conta
- 🎯 **Metas** com edição inline de progresso, valor e prazo
- 💰 **Orçamentos** por categoria com alerta de estouro
- 📈 **Investimentos** com alocação, rentabilidade YTD e lista de ativos
- 🌗 **Dark / Light mode** persistente (localStorage)
- 🎨 **Tema configurável** — cor de destaque, densidade
- 🙈 **Esconder saldos** com um clique (proteção visual)
- 🔐 **Auth com Google** via Firebase (com fallback demo)
- ⚡ **Pronto para API REST** com Axios + interceptor de auth

---

## 🚀 Quick start

```bash
# 1. Instalar dependências
npm install

# 2. (Opcional) Configurar Firebase
cp .env.example .env
# Preencha as variáveis VITE_FIREBASE_* com seus dados do console Firebase
# Sem .env, o app funciona com a conta demo (botão "Entrar com conta demo")

# 3. Rodar em dev
npm run dev

# 4. Build de produção
npm run build && npm run preview
```

Abra **http://localhost:5173**.

---

## 🏗️ Estrutura

```
src/
├── App.tsx                  # Provider tree + rotas
├── main.tsx                 # Entry point
│
├── components/
│   ├── charts/              # AreaTrend, IncomeExpenseBars, Donut, Sparkline, StackedBar
│   ├── icons/               # SVG icons (line, 24x24)
│   ├── kpi/                 # KpiCard
│   ├── layout/              # AppShell, Sidebar, Topbar
│   ├── transactions/        # AddTransactionModal
│   └── ui/                  # Button, Card, Chip, Input, Modal, ProgressBar, Segmented, Table
│
├── contexts/
│   ├── AppContext.tsx       # Domínio: transactions, goals, budgets, etc (useReducer)
│   ├── AuthContext.tsx      # User + signIn/signOut
│   └── ThemeContext.tsx     # mode, density, accent, hideBalances
│
├── data/
│   └── mock.ts              # Dados de exemplo (substituir por API)
│
├── hooks/
│   ├── useApp.ts
│   ├── useAuth.ts
│   ├── useLocalStorage.ts
│   ├── useMediaQuery.ts
│   └── useThemeContext.ts
│
├── pages/
│   ├── Dashboard.tsx
│   ├── Investimentos.tsx
│   ├── Login.tsx
│   ├── Metas.tsx
│   ├── Orcamentos.tsx
│   ├── Relatorios.tsx
│   ├── Settings.tsx
│   └── Transacoes.tsx
│
├── routes/
│   └── ProtectedRoute.tsx
│
├── services/
│   ├── api.ts               # Axios instance + auth interceptor
│   ├── auth.service.ts      # Wrapper Firebase Auth
│   └── firebase.ts          # Init Firebase SDK
│
├── styles/
│   └── GlobalStyle.tsx
│
├── theme/
│   ├── styled.d.ts          # styled-components type extension
│   ├── themes.ts            # buildTheme + light/dark color tables
│   └── tokens.ts            # palette, radii, fonts, density
│
├── types/
│   └── domain.ts            # Transaction, Goal, Budget, Investment, etc
│
└── utils/
    └── format.ts            # formatBRL, formatBRLShort, formatPercent
```

---

## 🔐 Configurando Firebase Auth (Google)

1. Acesse [console.firebase.google.com](https://console.firebase.google.com/) e crie um projeto
2. Em **Authentication → Sign-in method**, habilite **Google**
3. Em **Project settings → Your apps**, registre um app Web e copie a config
4. Cole os valores no `.env`:

```env
VITE_FIREBASE_API_KEY=...
VITE_FIREBASE_AUTH_DOMAIN=...
VITE_FIREBASE_PROJECT_ID=...
VITE_FIREBASE_STORAGE_BUCKET=...
VITE_FIREBASE_MESSAGING_SENDER_ID=...
VITE_FIREBASE_APP_ID=...
```

Sem essas variáveis, o app cai automaticamente no modo **demo** (login local em localStorage).

---

## 🌐 Conectando a uma API REST

O cliente Axios está em `src/services/api.ts` com:

- `baseURL` lido de `VITE_API_BASE_URL`
- Interceptor que injeta o ID token do Firebase no header `Authorization`
- Normalização centralizada de erros

Crie services por recurso (ex: `transactions.service.ts`) chamando `api.get('/transactions')`, `api.post(...)`, etc. Os tipos em `src/types/domain.ts` já refletem o contrato esperado.

Para trocar os mocks por dados reais, edite `src/contexts/AppContext.tsx` — substitua o `initialState` por estado vazio + um `useEffect` que carregue da API.

---

## 🎨 Sistema de design

Tokens em `src/theme/tokens.ts`. Temas light/dark compostos em `src/theme/themes.ts` via `buildTheme(mode, density, accent)`.

Use o tema via styled-components:

```tsx
const Box = styled.div`
  background: ${({ theme }) => theme.colors.surface};
  color: ${({ theme }) => theme.colors.text};
  padding: ${({ theme }) => theme.spacing.padCard};
`;
```

Os tipos são extendidos via `src/theme/styled.d.ts`, então `theme` é totalmente type-safe.

---

## 🧪 Scripts

```bash
npm run dev          # Vite dev server
npm run build        # tsc -b && vite build
npm run preview      # Servir o build local
npm run lint         # ESLint
npm run typecheck    # tsc --noEmit
```

---

## 🛣️ Próximos passos sugeridos

- [ ] Tela de configurações completa (perfil, notificações, contas conectadas)
- [ ] CRUD completo para metas (criar, excluir, marcar como concluída)
- [ ] Importação de CSV de extratos bancários
- [ ] Categorização automática por regras
- [ ] Notificações push de orçamento estourado
- [ ] Multi-tenant (organizações)
- [ ] Modo PWA / offline-first
- [ ] Testes (Vitest + Testing Library)
- [ ] CI/CD (GitHub Actions → Vercel/Netlify)

---

## 📄 Licença

Comercial. Todos os direitos reservados.
