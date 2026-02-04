---
title: "CAZAMAIS — Arquitetura de Agentes & Skills"
version: 1.0
last_updated: 2026-02-03
---

# 🏗️ CAZAMAIS — Arquitetura de Agentes & Skills

Visão geral da estrutura Antigravity Kit para CAZAMAIS.

---

## 📊 Estrutura Completa

```
claude/
├─ rules/
│  └─ GEMINI.md (10 regras mestras, sempre ativas)
│
├─ agents/ (9 especialistas)
│  ├─ reservations-specialist.md
│  ├─ billing-specialist.md
│  ├─ backend-specialist.md
│  ├─ database-architect.md
│  ├─ frontend-specialist.md
│  ├─ security-auditor.md
│  ├─ backoffice-specialist.md
│  ├─ testing-engineer.md
│  └─ orchestrator.md
│
├─ skills/
│  ├─ drizzle-schema/
│  │  └─ SKILL.md (schema Drizzle completo)
│  ├─ asaas-integration/
│  │  └─ SKILL.md (Asaas API + webhooks)
│  ├─ reservations-engine/
│  │  └─ SKILL.md (motor transacional)
│  ├─ tanstack-start-server/
│  │  └─ SKILL.md (TanStack Start SSR)
│  ├─ auth-rbac-patterns/
│  │  └─ SKILL.md (Auth.js + RBAC)
│  ├─ webhook-idempotency/ (Tier 2, criar depois)
│  ├─ tanstack-table-admin/ (Tier 2)
│  ├─ calendar-system/ (Tier 2)
│  ├─ billing-reconciliation/ (Tier 2)
│  └─ multi-tenant-queries/ (Tier 2)
│
└─ workflows/ (5 workflows orquestrados)
   ├─ setup-project.md
   ├─ implement-reservations.md
   ├─ integrate-asaas.md
   ├─ build-member-area.md
   └─ create-backoffice.md
```

---

## 🤖 Agentes (9 Especialistas)

| Agent | Foco | Skills Principais |
|-------|------|-------------------|
| **reservations-specialist** | Motor transacional, anti-overbooking | drizzle-transactions, availability-lock, calendar-system |
| **billing-specialist** | Asaas, webhooks, assinaturas | asaas-integration, webhook-idempotency, payment-conciliation |
| **backend-specialist** | APIs, server functions, domain logic | tanstack-start-server, api-patterns, error-handling |
| **database-architect** | Schema, migrações, indices, multi-tenant | drizzle-schema, database-design, multi-tenant-design |
| **frontend-specialist** | UI/UX, calendário, formulários | tanstack-router, shadcn-components, form-patterns |
| **security-auditor** | Auth, RBAC, validação, secrets | auth-rbac-patterns, secrets-management, security-scan |
| **backoffice-specialist** | Dashboard staff, tabelas, bulk ops | tanstack-table-admin, admin-patterns, reporting |
| **testing-engineer** | Testes unitários, integração, E2E | playwright-e2e, testing-patterns, race-condition-testing |
| **orchestrator** | Coordenação, workflows, dependencies | parallel-agents, workflow-management, project-planning |

---

## 🎯 Skills Tier-1 (Bloqueadores)

**Criados agora:**
1. ✅ **drizzle-schema** — Schema completo (15 tabelas)
2. ✅ **asaas-integration** — Asaas API + webhooks
3. ✅ **reservations-engine** — Motor transacional
4. ✅ **tanstack-start-server** — TanStack Start
5. ✅ **auth-rbac-patterns** — Auth.js + RBAC

**Tier 2 (próximas sprints):**
6. webhook-idempotency
7. tanstack-table-admin
8. calendar-system
9. billing-reconciliation
10. multi-tenant-queries

---

## 🔐 Regras Mestras (GEMINI.md)

**10 regras que TODAS implementações devem seguir:**

1. **Anti-overbooking** — SELECT FOR UPDATE em transações
2. **Idempotência em Webhooks** — eventId deduplication
3. **RBAC em Todo Lugar** — role validation obrigatória
4. **Multi-tenant Isolation** — account_id validado sempre
5. **Auditoria de Mudanças** — ReservationChangeLogs para tudo
6. **Validação com Zod** — toda entrada validada
7. **Secrets em Env Vars** — nunca hardcoded
8. **Transações Criticas** — operações atomicas
9. **Erros Genéricos** — nunca expor detalhes internos
10. **Rate Limiting** — endpoints públicos protegidos

**Violação = BLOQUEADOR DE DEPLOY.**

---

## 🚀 Workflows (Sprints)

### Sprint 1: Foundation (`/setup-project`)
- **Agentes:** database-architect, backend-specialist, security-auditor
- **Output:** Schema Drizzle + Auth.js + Server functions
- **Duration:** 2-3 days
- **Success:** Database rodando, Auth.js login funciona

### Sprint 2: Core Reservations (`/implement-reservations`)
- **Agentes:** reservations-specialist, database-architect, testing-engineer, security-auditor, backend-specialist
- **Output:** Motor transacional, anti-overbooking testado
- **Duration:** 3-4 days
- **Success:** Race condition testada, tudo verde

### Sprint 3: Billing (`/integrate-asaas`)
- **Agentes:** billing-specialist, backend-specialist, security-auditor, testing-engineer
- **Output:** Webhook idempotente, entitlements ativadas
- **Duration:** 2-3 days
- **Success:** Webhook mock funciona, idempotencia validada

### Sprint 4: Member Area (`/build-member-area`)
- **Agentes:** frontend-specialist, reservations-specialist, backend-specialist, testing-engineer
- **Output:** Calendário, create/reschedule/cancel funciona
- **Duration:** 3-4 days
- **Success:** E2E happy path passa

### Sprint 5: Backoffice (`/create-backoffice`)
- **Agentes:** backoffice-specialist, backend-specialist, database-architect, testing-engineer
- **Output:** Dashboard staff completo
- **Duration:** 3-4 days
- **Success:** Tabelas + filtros + bulk ops funcionam

### Sprint 6+: Polish & Production
- Analytics, performance, monitoring, deployment

---

## 📋 Checklist Pre-Sprint

**Antes de /setup-project:**
```
[ ] Neon database account criada
[ ] Cloudflare Workers account criado
[ ] Asaas Sandbox account criada
[ ] Repository estruturado (pnpm workspaces)
[ ] .env.example atualizado
```

**Antes de qualquer Sprint:**
```
[ ] Workflow lido por todos agentes
[ ] Dependências claras (o que esperar)
[ ] Success criteria documentado
[ ] Agentes confirmam recursos disponíveis
```

---

## 🔄 Coordenação Entre Agentes

### Comunicação

```
Quando agent A precisa output de agent B:

1. Checar dependencia em workflow
2. Esperado: agent B output em package/src location
3. Validar TypeScript types (.d.ts)
4. Integrar e reportar issues
```

### Exemplo: Backend esperando Database

```
database-architect entrega:
→ packages/db/schema.ts (types + relations)
→ packages/db/migrations/ (SQL)

backend-specialist integra:
→ import { db } from '@/db'
→ TypeScript autocomplete funciona
→ Queries tipo-seguras
```

---

## 🎬 Como Iniciar

**Passo 1: Revisar Estrutura**
```bash
cd /Users/ff/Dev/webapp/claude
find . -type f -name "*.md" | head -20
```

**Passo 2: Ler Regras**
```bash
cat rules/GEMINI.md
```

**Passo 3: Verificar Workflow Primeiro**
```bash
cat workflows/setup-project.md
```

**Passo 4: Invocar Workflow**
```
User: /setup-project
→ Orchestrator coordena agentes
→ database-architect começa schema
→ backend-specialist + security-auditor paralelo
→ Validação global
```

---

## 📊 Estatísticas

| Métrica | Valor |
|---------|-------|
| **Agentes** | 9 |
| **Skills (criados)** | 5 (Tier 1) |
| **Skills (planejados)** | 16 total |
| **Workflows** | 5 principais |
| **Regras Mestras** | 10 |
| **Tabelas DB** | 15 |
| **Endpoints Críticos** | 20+ |

---

## 🎯 Proximas Ações

1. ✅ **Estrutura criada** (este arquivo)
2. ⏳ **Sprint 1: /setup-project** — database-architect inicia
3. ⏳ **Sprint 2: /implement-reservations** — testing-engineer valida
4. ⏳ **Sprint 3: /integrate-asaas** — billing-specialist completa
5. ⏳ **Sprint 4: /build-member-area** — frontend-specialist brilha
6. ⏳ **Sprint 5: /create-backoffice** — backoffice-specialist finaliza

---

## 📞 Quando Usar Cada Agent

| Pergunta | Agent |
|----------|-------|
| "Como estruturar o banco?" | database-architect |
| "Como fazer reserva transacional?" | reservations-specialist |
| "Como integrar Asaas?" | billing-specialist |
| "Como estruturar APIs?" | backend-specialist |
| "Como fazer UI bonita?" | frontend-specialist |
| "Como validar segurança?" | security-auditor |
| "Como fazer dashboard?" | backoffice-specialist |
| "Como testar tudo?" | testing-engineer |
| "Como coordenar tudo?" | orchestrator |

---

## 📖 Referências Rapidas

- **GEMINI.md** — Regras que NINGUÉM pode violar
- **database-architect.md** — Entenda schema completo
- **reservations-specialist.md** — Anti-overbooking logic
- **billing-specialist.md** — Webhook idempotencia
- **security-auditor.md** — RBAC + Auth.js
- **testing-engineer.md** — Race conditions + E2E
- **setup-project.md** — Primeiro workflow

---

**Status:** 🟢 PRONTO PARA COMEÇAR

**Proxima Ação:** Execute `/setup-project` quando pronto.

---

Created: 2026-02-03 | v1.0
