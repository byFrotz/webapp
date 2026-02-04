---
name: setup-project
type: workflow
trigger: "/setup-project"
agents:
  - database-architect
  - backend-specialist
  - security-auditor
estimated_time: "2-3 days"
description: Inicializa monorepo, schema Drizzle, e Auth.js. Output pronto para Sprint 2.
---

# Workflow: /setup-project

## Objetivo

Criar fundacao do projeto (monorepo + schema + migracao + auth).

**Success Criteria:**
- [ ] pnpm install rodando
- [ ] Schema Drizzle aplicado em Neon
- [ ] Primeira migracao rodou
- [ ] Auth.js configurado e session funciona
- [ ] Server functions básicas respondendo

---

## Step 1: Database Architect Setup Schema

**Agent:** database-architect

**Tarefas:**
1. Criar `packages/db/schema.ts` (todas 15 tabelas)
2. Gerar migracao: `pnpm db:generate "initial_schema"`
3. Validar constraints (capacity > 0, reserved <= capacity)
4. Criar seed inicial (recursos, slots)

**Output:**
- `packages/db/schema.ts` — completo
- `packages/db/migrations/001_initial_schema.sql` — gerado
- `packages/db/seed.ts` — dados iniciais

**Validacao:**
```bash
cd packages/db
pnpm db:migrate
# Esperado: Connected to Neon, migrations applied ✓
```

---

## Step 2: Backend Specialist Server Setup (Paralelo com Step 1)

**Agent:** backend-specialist

**Tarefas:**
1. Estruturar `apps/web/src/server/`
   - middleware/
   - functions/
   - context.ts
   - webhooks/
2. Criar server function exemplo: `getReservations()`
3. Validacao Zod base

**Output:**
- `apps/web/src/server/` estrutura
- `apps/web/src/server/context.ts` com user + account + role
- `apps/web/src/server/middleware/auth.ts`

**Validacao:**
```bash
cd apps/web
pnpm dev
# Esperado: Server rodando, sem TypeScript errors
```

---

## Step 3: Security Auditor Auth Setup (Paralelo com Step 1-2)

**Agent:** security-auditor

**Tarefas:**
1. Configurar Auth.js (NextAuth ou similar)
   - Google OAuth setup
   - Credentials provider (email + password)
2. JWT token com role
3. Session strategy (maxAge 30 dias)
4. Callbacks jwt() e session()

**Output:**
- `src/server/auth.ts` — Auth.js config
- `src/lib/auth.ts` — helpers
- `.env.example` — AUTH_SECRET, GOOGLE_CLIENT_ID, etc

**Validacao:**
```bash
# Login com Google
curl http://localhost:3000/auth/signin
# Esperado: Signin page renderiza
```

---

## Step 4: Orchestrator Validação Global

**Agent:** orchestrator

**Tarefas:**
1. Verificar todas 3 etapas completadas
2. Rodar checklist:
   - [ ] Schema rodando
   - [ ] Server functions respondendo
   - [ ] Auth.js login funciona
   - [ ] TypeScript sem erros
   - [ ] Tests passam
3. Documentar status em README

**Output:**
- `ARCHITECTURE.md` — overview
- `README.md` — setup instructions atualizado

---

## Dependencias

```
Step 1 (database-architect)
  ↓
Step 2 & 3 (paralelo: backend-specialist, security-auditor)
  ↓
Step 4 (orchestrator validation)
```

---

## Criterios de Sucesso

```
✅ Neon database conectado
✅ Schema migrations rodou
✅ Server functions respondendo (sem RBAC ainda)
✅ Auth.js: login → JWT token com role
✅ TypeScript compiles sem erros
✅ Tests: 0 failures
```

---

## Proximo Passo

→ `/implement-reservations` (Sprint 2)

---

**Created:** 2026-02-03
