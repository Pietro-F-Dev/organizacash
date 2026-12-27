# OrganizaCash

Controle financeiro para freelancers e autônomos: receitas, despesas, contas recorrentes, metas, orçamentos e investimentos em um só painel.

**[Acessar o app](https://organizacash.vercel.app)** (login com Google)

![React](https://img.shields.io/badge/React-18-61DAFB?style=flat-square&logo=react&logoColor=black)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?style=flat-square&logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-8-646CFF?style=flat-square&logo=vite&logoColor=white)
![Firebase](https://img.shields.io/badge/Firebase-Auth-FFCA28?style=flat-square&logo=firebase&logoColor=black)

![Dashboard do OrganizaCash com receitas, despesas, saldo, fluxo de caixa e gastos por categoria](docs/screenshots/dashboard.png)

## Funcionalidades

| Tela | O que faz |
| --- | --- |
| **Dashboard** | Receitas, despesas, saldo e total investido, com fluxo de caixa semanal, mensal, trimestral ou anual |
| **Transações** | Cadastro, edição, busca, filtros e ordenação; importação de extrato CSV e exportação para impressão ou PDF |
| **Agenda** | Contas e receitas recorrentes (semanais, mensais ou anuais), com aviso de atraso; pagar ou receber gera a transação |
| **Metas** | Depósitos e retiradas, progresso e sugestão de aporte mensal para cumprir os prazos |
| **Orçamentos** | Limite mensal por categoria, com alertas em 60%, 80% e 100% |
| **Investimentos** | Carteira por tipo de ativo, rentabilidade no ano e dividendos; cada aporte gera a transação correspondente |
| **Relatórios** | Receitas e despesas, margem líquida, distribuição de gastos e evolução do patrimônio |
| **Configurações** | Contas, categorias, foto de perfil, notificações e aparência |

O app também tem tema claro e escuro, botão para esconder os saldos, layout responsivo e pode ser instalado como PWA.

## Telas

| Transações | Agenda |
| :---: | :---: |
| ![Lista de transações com filtros](docs/screenshots/transacoes.png) | ![Contas e receitas recorrentes dos próximos 30 dias](docs/screenshots/agenda.png) |
| **Metas** | **Orçamentos** |
| ![Progresso das metas financeiras](docs/screenshots/metas.png) | ![Limites mensais por categoria](docs/screenshots/orcamentos.png) |
| **Investimentos** | **Tema claro** |
| ![Carteira de investimentos](docs/screenshots/investimentos.png) | ![Dashboard no tema claro](docs/screenshots/dashboard-claro.png) |

<sub>Capturas feitas com dados fictícios.</sub>

## Tecnologias

- **Interface:** React 18, TypeScript, Styled Components e Recharts
- **Rotas:** React Router 7
- **Autenticação:** Firebase Auth (Google)
- **Dados:** API REST via Axios
- **Build e deploy:** Vite e Vercel

## Como rodar

Você precisa do Node.js 20.19 ou 22.12 em diante.

```bash
git clone https://github.com/Pietro-F-Dev/organizacash.git
cd organizacash
npm install
npm run dev
```

O app abre em <http://localhost:5173>.

Sem um arquivo `.env`, o login oferece uma **conta demo**. Ela permite navegar pelas telas, mas começa vazia e não salva transações, metas nem os demais dados que dependem da API.

### Configuração completa

Este repositório contém só o front-end. Para salvar dados, você precisa de um projeto no Firebase e de uma API com os [endpoints abaixo](#api).

1. Crie um projeto no [console do Firebase](https://console.firebase.google.com/).
2. Em **Authentication → Sign-in method**, habilite o **Google**.
3. Em **Project settings → Your apps**, registre um app Web.
4. Copie `.env.example` para `.env` e preencha os valores:

| Variável | Descrição |
| --- | --- |
| `VITE_FIREBASE_API_KEY` | Chave do app Web |
| `VITE_FIREBASE_AUTH_DOMAIN` | Domínio de autenticação |
| `VITE_FIREBASE_PROJECT_ID` | ID do projeto |
| `VITE_FIREBASE_STORAGE_BUCKET` | Bucket do projeto |
| `VITE_FIREBASE_MESSAGING_SENDER_ID` | ID do remetente |
| `VITE_FIREBASE_APP_ID` | ID do app |
| `VITE_FIREBASE_MEASUREMENT_ID` | ID do Google Analytics (não está no `.env.example`) |
| `VITE_API_BASE_URL` | Endereço da API, por exemplo `http://localhost:3001/api` |

### Scripts

| Comando | O que faz |
| --- | --- |
| `npm run dev` | Inicia o servidor de desenvolvimento |
| `npm run build` | Verifica os tipos e gera a versão de produção em `dist/` |
| `npm run preview` | Serve localmente a versão de produção |
| `npm run lint` | Analisa o código com ESLint |
| `npm run typecheck` | Verifica os tipos sem gerar arquivos |

## API

O front-end envia o ID token do Firebase em `Authorization: Bearer <token>`. A API deve validar esse token e devolver apenas os dados do usuário autenticado.

| Recurso | GET | POST | PUT `/:id` | DELETE `/:id` |
| --- | :---: | :---: | :---: | :---: |
| `/transactions` | ✓ | ✓ | ✓ | ✓ |
| `/goals` | ✓ | ✓ | ✓ | ✓ |
| `/accounts` | ✓ | ✓ | | ✓ |
| `/categories` | ✓ | ✓ | | ✓ |
| `/budgets` | ✓ | ✓ | | ✓ |
| `/investments` | ✓ | ✓ | | ✓ |

Os formatos estão em [`src/types/domain.ts`](src/types/domain.ts). As recorrências da Agenda, a foto de perfil e as preferências de aparência ficam no `localStorage` do navegador e não são sincronizadas entre dispositivos.

## Importação de extratos

Em **Transações → Importar**, envie um arquivo `.csv` separado por vírgula ou ponto e vírgula:

```csv
data;descrição;valor
05/03/2026;Projeto site;2500,00
07/03/2026;Internet;-119,90
```

- **Data:** `DD/MM/AAAA` ou `AAAA-MM-DD`
- **Valor:** `1.234,56` ou `1234.56`; negativo indica saída

É possível escolher as colunas antes de importar. A categoria e a conta selecionadas valem para todas as linhas.

## Estrutura do projeto

```
src/
├── components/   # Interface, gráficos, layout e modais
├── contexts/     # Estado global: dados, autenticação e tema
├── data/         # Categorias padrão, criadas no primeiro login
├── hooks/        # Recorrências, notificações e acesso aos contextos
├── pages/        # Uma página por tela
├── routes/       # Proteção de rotas
├── services/     # Firebase e chamadas à API
├── styles/       # Estilos globais
├── theme/        # Cores, densidade e temas
├── types/        # Tipos do domínio
└── utils/        # Formatação e estatísticas
```

## Próximos passos

- [ ] Testes automatizados
- [ ] Integração contínua com GitHub Actions
- [ ] Categorização automática por regras
- [ ] Sincronização das recorrências entre dispositivos
- [ ] Notificações push

## Licença

Todos os direitos reservados.
