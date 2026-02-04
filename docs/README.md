# Cazamais — Funil + Reservas + Área de Membros (TanStack)

> **Objetivo do produto**
> Um cliente chega via anúncio (ex.: Instagram), escolhe um plano recorrente ou avulso, paga via **Asaas**, recebe acesso à área restrita e consegue **gerenciar reservas** (criar, alterar, remarcar, cancelar, upgrade/downgrade).
> A equipe **Staff** administra **recursos**, **slots**, **preços** e **capacidade (vagas)** por período/data/horário, e acompanha clientes e reservas.

---

## 🏗️ Arquitetura de Agentes & Skills

### Minha Identidade
**Sou o Arquiteto de Software desta webapp.** Responsável por:
- ✅ Validar decisões técnicas (stack, padrões, segurança)
- ✅ Coordenar 9 agentes especialistas (reservations, billing, backend, database, frontend, security, backoffice, testing, orchestrator)
- ✅ Garantir conformidade com **10 regras mestras** (GEMINI.md)
- ✅ Orquestrar 5 workflows (sprints) até produção
- ✅ Escalar bloqueadores e riscos

### Estrutura do Projeto (Antigravity Kit)
```
claude/
├─ rules/GEMINI.md              (10 regras que NINGUÉM pode violar)
├─ agents/ (9 especialistas)     (reservations, billing, backend, database, frontend, security, backoffice, testing, orchestrator)
├─ skills/ (16 total)            (drizzle-schema, asaas-integration, reservations-engine, auth-rbac, etc)
└─ workflows/ (5 sprints)        (setup-project, implement-reservations, integrate-asaas, build-member-area, create-backoffice)
```

### Regras Mestras (Invioláveis)
1. **Anti-overbooking** — `SELECT FOR UPDATE` em transações
2. **Idempotência** — webhooks não duplicam (eventId deduplication)
3. **RBAC** — role validation obrigatória em tudo
4. **Multi-tenant** — `account_id` validado sempre
5. **Auditoria** — log de todas mudanças
6. **Validação Zod** — entrada sempre validada
7. **Secrets em Env** — nunca hardcoded
8. **Transações** — operações críticas atomicas
9. **Erros Genéricos** — sem detalhes internos
10. **Rate Limiting** — endpoints públicos protegidos

### Como Começar
**Executar primeiro workflow:**
```bash
# /setup-project (Sprint 1: 2-3 dias)
# database-architect + backend-specialist + security-auditor
# Output: Schema Drizzle + Auth.js + migrações rodando
```

**Documentação completa:**
- `claude/ARCHITECTURE.md` — visão geral
- `claude/rules/GEMINI.md` — regras mestras
- `claude/workflows/setup-project.md` — primeiro passo

---

## Stack definida (até agora)

### Frontend + Fullstack (TanStack)
- **TanStack Start** (SSR + server functions)  
- **TanStack Router** (rotas typesafe)
- **TanStack Query** (cache, mutations, invalidação)
- **TanStack Table** (backoffice/admin)
- **TanStack Form + Zod** (forms + validação)

### UI
- **Tailwind CSS**
- **shadcn/ui** (componentes para dashboard/área de membros)

### Auth & Acesso
- **Auth.js** (login, sessões, providers)
- **RBAC** (papéis no banco + guardas em rotas/server functions):
  - `member` (usuário final)
  - `staff` (operacional)
  - `admin` (gestão)

### Banco & ORM
- **PostgreSQL (Neon)**
- **Drizzle ORM** + migrations

### Pagamentos
- **Asaas (API + Webhooks)**  
  - Checkout/assinaturas/cobranças via API
  - Webhooks como “fonte de verdade” de status (pago, cancelado, inadimplente etc.)
  - Idempotência para suportar reentregas (“at least once”)

### Hospedagem (Setup A)
- **Cloudflare Workers** (API + SSR/edge runtime)  
  - Deploy via **Wrangler**
- (Opcional) **Cloudflare Pages** para assets estáticos — dependendo do template do TanStack Start adotado

### Jobs / Automação (provisionado)
- **Trigger.dev** _ou_ **Upstash QStash/Cron** (geração de disponibilidade, materialização de reservas futuras, expiração de créditos, e-mails)

### Observabilidade (recomendado)
- **Sentry** (erros)
- **PostHog** (produto/analytics)
- **Resend** (e-mail transacional)

---

## Infra: por que Cloudflare + Neon?

- **Custo fixo ~zero no começo** (free tiers) e **pague conforme usar** no crescimento.
- **Webhooks estáveis**: Workers é excelente como endpoint público.
- **Postgres transacional**: necessário para evitar **overbooking** com lock/transaction.

**Upgrade path**
- Cloudflare: subir do Free para plano pago conforme volume.
- Neon: migrar para “pay-as-you-go” conforme compute/armazenamento.

---

## Arquitetura de alto nível

### Principais módulos
- **Landing + funil**: SSR para performance/conversão.
- **Área de membros**: calendário, reservas, gestão de plano.
- **Backoffice Staff**: recursos, slots, preços, capacidade, visão por período.
- **Motor de reservas**: transacional, anti-overbooking.
- **Billing Asaas**: API + webhooks + conciliação de status.
- **Multi-tenant (Account/Empresa)**: cliente pode compartilhar períodos com membros da equipe.

### Multi-tenant / Equipes
- `Account` (empresa/cliente)
- `AccountMember` (usuários vinculados à conta, com role interno)
- `Seat/Posição` (opcional, se houver limite de pessoas por plano)
- Reservas associadas a `account_id` e `booked_by_user_id`

---

## Modelos de domínio (mínimo recomendado)

### Reservas (anti-overbooking)
- `Resource` — espaço/ambiente (ex.: Coworking, Sala 1, Sala 2)
- `SlotType` — tipo de período (ex.: manhã 5h, tarde 5h, HH 2h)
- `Availability` — capacidade por `resource + slot + date`  
  - campos: `capacity`, `reserved`
- `Reservation` — reserva do usuário/conta
- `ReservationChangeLog` — auditoria de alterações

**Regra de ouro**: criação/alteração de reserva deve rodar em **transação** com lock na linha de `Availability` (ex.: `SELECT ... FOR UPDATE`) para nunca exceder `capacity`.

### Planos / Entitlements
- `Plan` / `Product` — plano recorrente, plano avulso
- `Entitlement` — “direito” do cliente (ex.: 3 períodos/semana, tipos permitidos)
- `BillingCustomer` — referência ao cliente no Asaas
- `BillingSubscription` / `BillingPayment` — referência a assinatura/cobrança/eventos (status e datas)

---

## Integração Asaas (API + Webhooks)

### Outbound (seu sistema → Asaas)
- Enviar a **API Key** no header **`access_token`** (produção/sandbox conforme ambiente).
- Recomendação: encapsular em `packages/billing-asaas`.

### Inbound (Asaas → seu sistema)
- Endpoint sugerido: `POST /webhooks/asaas`
- Configure um **Authentication Token** no painel de Webhooks do Asaas para receber esse token no header **`asaas-access-token`** (valide em todos os POSTs).
- Implemente **idempotência**:
  - registre `eventId`/`paymentId` processados e ignore duplicados
- Responda **HTTP 200** rapidamente e processe de forma assíncrona quando possível (fila/job), para evitar bloqueio/pausa de fila.

---

## Estrutura sugerida do repositório

```txt
.
├─ apps/
│  └─ web/                  # TanStack Start app (SSR + UI)
├─ packages/
│  ├─ db/                   # Drizzle schema + migrations + client
│  ├─ billing-asaas/         # SDK/clients + tipagem + idempotência
│  ├─ domain/                # regras de negócio (reservas, entitlements)
│  └─ ui/                    # design system (shadcn + wrappers)
├─ docs/
│  └─ planos_precos.md       # base interna (opcional)
└─ tooling/
   └─ scripts/               # seeds, jobs, utilitários
```

---

## Pré-requisitos
- **Node.js 20+**
- **pnpm**
- **Conta Cloudflare** (Workers + Wrangler)
- **Conta Neon** (Postgres)
- **Conta Asaas** (Sandbox + Produção)

---

## Variáveis de ambiente

Crie um `.env` (local) e configure secrets no Cloudflare (produção).

### App / Auth
- `AUTH_SECRET=...`
- `AUTH_URL=http://localhost:3000` (local)
- `AUTH_TRUST_HOST=true` (quando necessário)

### Banco
- `DATABASE_URL=postgresql://...` (Neon)

### Asaas
- `ASAAS_ENV=sandbox|production`
- `ASAAS_API_KEY=...` (chave da API)
- `ASAAS_WEBHOOK_TOKEN=...` (o token que você configurou no webhook — esperado no header `asaas-access-token`)

### Observabilidade (opcional)
- `SENTRY_DSN=...`
- `POSTHOG_KEY=...`

---

## Setup local (passo a passo)

1) Instalar dependências
```bash
pnpm install
```

2) Configurar `.env`
```bash
cp .env.example .env
# preencha DATABASE_URL, ASAAS_API_KEY etc.
```

3) Rodar migrations
```bash
pnpm db:migrate
```

4) Subir em dev (Workers)
```bash
pnpm dev
# ou: wrangler dev (dependendo do template)
```

---

## Migrations & Seeds (Drizzle)

Sugestão de scripts:

```bash
pnpm db:generate   # gera migrations a partir do schema
pnpm db:migrate    # aplica no DATABASE_URL
pnpm db:seed       # cria recursos/slots iniciais
```

> Dica: no começo, um `seed` criando `Resource` + `SlotType` + `Availability` (rolling window) já destrava o backoffice.

---

## Deploy (Cloudflare Workers)

1) Instalar/Configurar Wrangler
```bash
pnpm add -D wrangler
wrangler login
```

2) Configurar projeto (ex.: `wrangler.toml`) e secrets
```bash
wrangler secret put DATABASE_URL
wrangler secret put ASAAS_API_KEY
wrangler secret put ASAAS_WEBHOOK_TOKEN
wrangler secret put AUTH_SECRET
```

3) Deploy
```bash
pnpm deploy
# ou: wrangler deploy
```

---

## Backoffice (Staff)
- Tabelas com **TanStack Table** (filtros por data/período/recurso/status)
- Ações:
  - criar/editar recursos e capacidades
  - configurar preços por slot/recurso
  - visualizar clientes e reservas por período
  - bloqueios de agenda (manutenção/eventos)

---

## Roadmap imediato (recomendado)

1) **Esqueleto do catálogo** (plano recorrente / avulso por créditos / HH avulso) + entitlements  
2) **Motor transacional de reservas** (`Availability` lock + `Reservation`)  
3) **Integração Asaas**:
   - criação de cliente/cobrança/assinatura
   - webhook: status → liberar acesso / suspender / cancelar
4) **Área de membros**:
   - calendário, remarcação, cancelamento
   - compartilhamento de períodos com equipe (Account Members)
5) **Backoffice Staff**:
   - capacidade/preço por recurso/slot
   - visão por período e relatórios básicos

---

## Convenções
- **Webhooks**: sempre idempotentes
- **Reservas**: sempre transacionais
- **Auditoria**: registre alterações (quem/quando/de→para)
- **Permissões**: negar por padrão (allowlist de actions por role)

---

## Licença
Proprietária (definir futuramente).
