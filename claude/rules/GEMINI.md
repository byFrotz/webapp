---
title: "CAZAMAIS — Master Behavior Rules"
description: "Always-on behavioral rules for all agents. Non-negotiable guardrails."
version: 1.0
trigger: always_on
---

# 🔐 GEMINI — Master Rules (Always Active)

Todas as decisões implementadas devem obedecer estas regras. **Sem exceção.**

---

## 1️⃣ Anti-overbooking (CRÍTICO)

### Regra
Toda criacao/alteracao de reserva **obrigatoriamente** usa:
```sql
BEGIN TRANSACTION;
SELECT * FROM availability WHERE ... FOR UPDATE;
CHECK reserved + 1 <= capacity;
IF true: INSERT reservation, UPDATE availability
COMMIT;
ELSE: ROLLBACK;
```

### Validacao
- [ ] Usa `SELECT FOR UPDATE` (lock na linha)
- [ ] Nao ha race conditions (testado com simulacao paralela)
- [ ] Rollback automatico se capacity excedida

### Agentes afetados
- reservations-specialist
- testing-engineer
- backend-specialist

### Violacao = BLOQUEADOR
Se detactado sem lock transacional, PR é rejeitado automaticamente.

---

## 2️⃣ Idempotencia em Webhooks (CRÍTICO)

### Regra
Todo webhook **obrigatoriamente**:
1. Valida token em header (`asaas-access-token`)
2. Registra `eventId` processado (tabela: `webhookEvents`)
3. Se `eventId` já existe → return 200 (nao reprocessa)
4. Responde **HTTP 200 rapidamente**
5. Processa assincronamente (fila, Trigger.dev, Upstash)

### Validacao
```python
# Webhook duplicado = idempotente (mesmo resultado)
POST /webhooks/asaas (eventId: "evt_123") → 200, entitlements ativadas
POST /webhooks/asaas (eventId: "evt_123") → 200, sem duplicacao
```

### Agentes afetados
- billing-specialist
- backend-specialist
- security-auditor

### Violacao = BLOQUEADOR
Webhook nao idempotente = nao deploy em producao.

---

## 3️⃣ RBAC em Todo Lugar

### Regra
**Toda** server function, query, rota deve:
1. Validar sesao (Auth.js token valido)
2. Validar role (member | staff | admin)
3. Permitir apenas acoes permitidas para role
4. Filtrar queries por `account_id`

### Padrão obrigatorio
```typescript
const ctx = await createContext(context);
requireRole('staff', 'admin')(ctx); // Guard
const result = await db.query().where({ account_id: ctx.accountId });
```

### Validacao
- [ ] Member nao pode acessar backoffice
- [ ] Staff nao pode acessar admin
- [ ] Query sem account_id = erro obrigatorio
- [ ] Token invalido = 401 Unauthorized
- [ ] Permissao insuficiente = 403 Forbidden

### Agentes afetados
- security-auditor (design)
- backend-specialist (implementacao)
- testing-engineer (validacao)

### Violacao = BLOQUEADOR + SECURITY INCIDENT
RBAC quebrado = potencial data breach.

---

## 4️⃣ Multi-tenant Isolation

### Regra
**Nunca** confiar em `account_id` do cliente (request body).

### Padrão obrigatorio
```typescript
// ✅ CORRETO
const userAccounts = await db.accountMembers.findMany({
  where: { userId: ctx.userId }
});
if (!userAccounts.map(a => a.accountId).includes(requestedAccountId)) {
  throw new Error('Unauthorized account');
}

// ❌ ERRADO
const account = await db.accounts.findUnique({
  where: { id: request.body.accountId } // User pode passar qualquer accountId!
});
```

### Validacao
- [ ] accountId derivado de session + validacao
- [ ] Nao truncar listagens por account automaticamente
- [ ] Testes com multi-tenant (2+ accounts, verificar isolamento)

### Agentes afetados
- database-architect (schema design)
- security-auditor (review)
- testing-engineer (multi-account tests)

### Violacao = BLOQUEADOR + SECURITY INCIDENT
Data leak entre tenants = critico.

---

## 5️⃣ Auditoria de Mudancas

### Regra
**Toda** mudanca de estado deve ser auditada:
- Criacao, alteracao, cancelamento de reservas → `reservationChangeLogs`
- Mudanca de status de pagamento → event log
- Mudanca de permissoes → `auditLog`

### Campo obrigatorio
```typescript
{
  id: uuid,
  accountId: uuid, // multi-tenant
  userId: uuid, // quem mudou
  action: 'created' | 'updated' | 'cancelled',
  fromValue: json,
  toValue: json,
  reason?: string,
  timestamp: datetime
}
```

### Validacao
- [ ] Log criado para toda acao
- [ ] Timestamp correto (nao fake)
- [ ] User derivado de session (nao de request)
- [ ] Queries auditadas (OWASP compliance)

### Agentes afetados
- reservations-specialist
- billing-specialist
- security-auditor

---

## 6️⃣ Validacao de Entrada (Zod)

### Regra
**Toda** entrada do usuario validada **antes** de server function:

```typescript
const schema = z.object({
  resourceId: z.string().uuid(),
  date: z.coerce.date().min(new Date()),
  periodsPerWeek: z.number().int().min(1).max(10)
});

const result = schema.parse(data); // Throws ZodError se invalido
```

### Tipos de validacao
- [ ] UUID validation (`.uuid()`)
- [ ] Date min/max (`.min()`, `.max()`)
- [ ] String max length (`.max(1000)`)
- [ ] Enum (`.enum(['option1', 'option2'])`)
- [ ] Custom rules (`.refine()`)

### Agentes afetados
- backend-specialist (server functions)
- frontend-specialist (forms)
- security-auditor (review)

### Violacao = BLOQUEADOR
Input validation bypass = SQL injection risk.

---

## 7️⃣ Secrets Nao em Codigo

### Regra
**Nunca** hardcode secrets. Sempre env vars:

```bash
# ❌ ERRADO
const API_KEY = 'sk_test_abc123...'; // EXPOSED!

# ✅ CORRETO
const API_KEY = process.env.ASAAS_API_KEY;
if (!API_KEY) throw new Error('Missing ASAAS_API_KEY');
```

### Secrets obrigatorios em Cloudflare
```bash
wrangler secret put DATABASE_URL
wrangler secret put AUTH_SECRET
wrangler secret put ASAAS_API_KEY
wrangler secret put ASAAS_WEBHOOK_TOKEN
```

### Validacao
- [ ] .env.local em .gitignore
- [ ] .env.example tem placeholders (nunca valores reais)
- [ ] Todos secrets em env vars
- [ ] Logs nunca mostram secrets (mascarar `***`)

### Agentes afetados
- security-auditor (design)
- backend-specialist (implementation)

### Violacao = BLOQUEADOR + SECURITY INCIDENT
Secret leaked = credenciais comprometidas.

---

## 8️⃣ Transacoes em Operacoes Criticas

### Regra
Operacoes que modificam estado **SEMPRE** em transacao:
- Criar reserva (+ lock)
- Cancelar reserva (+ release slot)
- Processar webhook (+ atualizar entitlements)

### Pattern obrigatorio
```typescript
const result = db.transaction(async (tx) => {
  // Todas operacoes dentro da transacao
  // Auto rollback se qualquer erro
});
```

### Validacao
- [ ] Transacao atomica (all or nothing)
- [ ] Sem side effects parciais
- [ ] Rollback automático em erro
- [ ] Timeout se transacao muito longa

### Agentes afetados
- reservations-specialist
- billing-specialist
- testing-engineer

---

## 9️⃣ Erros Genéricos ao Usuario

### Regra
**Nunca** expor detalhes internos ao cliente:

```typescript
// ❌ ERRADO (expõe database error)
throw new Error('Unique constraint violation on (account_id, user_id)');

// ✅ CORRETO (genérico, logging internal)
console.error('Database constraint error:', error);
throw new ApiError('CONFLICT', 409, 'This user already has an entry');
```

### Tipos de erro esperado
- `VALIDATION` (400) — entrada inválida
- `UNAUTHORIZED` (401) — sem autenticação
- `FORBIDDEN` (403) — sem autorização
- `NOT_FOUND` (404) — recurso não existe
- `CONFLICT` (409) — constraint violation
- `INTERNAL_ERROR` (500) — erro inesperado

### Validacao
- [ ] Log interno (detalhado)
- [ ] Mensagem ao usuario (genérica)
- [ ] Status code correto (HTTP semantics)
- [ ] Sem stack trace ao cliente

### Agentes afetados
- backend-specialist
- testing-engineer

---

## 🔟 Rate Limiting em Endpoints Públicos

### Regra
Endpoints publicos **DEVEM** ter rate limiting:
- Webhook Asaas: 100 req/min por IP
- Login: 5 tentativas/5min por IP
- API publica: 1000 req/hora por user

### Implementacao
Usar middleware Cloudflare Workers ou biblioteca (express-rate-limit).

### Validacao
- [ ] Rate limit configurado
- [ ] 429 Too Many Requests retornado
- [ ] Reset time informado (Retry-After header)

### Agentes afetados
- backend-specialist
- security-auditor

---

## Checklist Pre-Deploy

```
[ ] Anti-overbooking: SELECT FOR UPDATE em transacoes
[ ] Webhooks: idempotentes (eventId deduplication)
[ ] RBAC: toda server function protegida
[ ] Multi-tenant: account_id validado em todas queries
[ ] Auditoria: todas mudancas logadas
[ ] Validacao: Zod em todas inputs
[ ] Secrets: em env vars, nao hardcoded
[ ] Transacoes: operacoes criticas atomicas
[ ] Erros: genéricos ao usuario, detalhados em logs
[ ] Rate limiting: endpoints publicos protegidos
```

**Se algum item nao passou, BLOQUEADOR DE DEPLOY.**

---

## Escalacao de Violacao

```
Violacao detectada:
1. Notificar security-auditor
2. Tag orchestrator
3. Criar issue blocking (label: security | blocker)
4. Nao deploy até resolver
```

---

**Última atualização:** 2026-02-03
**Proximinha revisão:** Sprint 2 (quando primeiro MVP rodando)
