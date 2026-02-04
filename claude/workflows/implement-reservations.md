---
name: implement-reservations
type: workflow
trigger: "/implement-reservations"
agents:
  - reservations-specialist
  - database-architect
  - testing-engineer
  - security-auditor
  - backend-specialist
estimated_time: "3-4 days"
dependencies:
  - setup-project
description: Implementa motor transacional de reservas com anti-overbooking.
---

# Workflow: /implement-reservations

## Objetivo

Criar motor transacional robusto para reservas (sem overbooking).

**Success Criteria:**
- [ ] Transacoes com SELECT FOR UPDATE funcionam
- [ ] Race conditions testadas (2 users simultâneo)
- [ ] Auditoria de todas mudancas
- [ ] Entitlements validadas (user tem direito?)
- [ ] 12h rule validada (remarcacao)

---

## Step 1: Reservations Specialist Domain Logic (Paralelo)

**Agent:** reservations-specialist

**Tarefas:**
1. Criar `packages/domain/reservations.ts`:
   - `createReservationTransaction()`
   - `updateReservationTransaction()`
   - `cancelReservationTransaction()`
2. Usar `BEGIN TRANSACTION + SELECT FOR UPDATE`
3. Validar entitlements (user tem direito?)
4. Validar 12h rule
5. Criar auditoria em reservationChangeLogs

**Output:**
- `packages/domain/reservations.ts` — funcoes transacionais

**Pattern obrigatorio:**
```typescript
export async function createReservationTransaction(
  accountId: string,
  userId: string,
  resourceId: string,
  slotTypeId: string,
  date: Date
) {
  return db.transaction(async (tx) => {
    // 1. Validate entitlements
    // 2. SELECT FOR UPDATE availability
    // 3. Check capacity
    // 4. INSERT reservation
    // 5. UPDATE availability.reserved
    // 6. Log audit
    // Return reservation
  });
}
```

---

## Step 2: Database Architect Query Optimization

**Agent:** database-architect

**Tarefas:**
1. Validar indices (account_id, resourceId, slotTypeId, date)
2. Optimizar query availability lookup
3. Validar constraints (capacity > 0, reserved <= capacity)

**Output:**
- Indices criados/validados
- Query plans reviewed (EXPLAIN ANALYZE)

---

## Step 3: Testing Engineer Unit + Integration (Paralelo)

**Agent:** testing-engineer

**Tarefas:**
1. Unit tests: createReservation, updateReservation, cancelReservation
2. Integration tests: completo flow (create → reschedule → cancel)
3. **Race condition test**: 2 users simultâneo, capacity 1
   - Esperado: 1 sucesso, 1 erro (nao overbooking)
4. Test fixtures: seed, factories

**Output:**
- `tests/unit/reservations.test.ts` — testes unitarios
- `tests/integration/reservations-flow.test.ts` — flows
- `tests/e2e/race-conditions.spec.ts` — Playwright race test

**Race Condition Test:**
```typescript
// Simulate 2 users reserving same slot
const [res1, res2] = await Promise.allSettled([
  createReservation(user1, slot, date),
  createReservation(user2, slot, date)
]);

// Assert: exactly 1 sucesso
expect(
  (res1.status === 'fulfilled') !== (res2.status === 'fulfilled')
).toBe(true);
```

---

## Step 4: Backend Specialist Server Functions

**Agent:** backend-specialist

**Tarefas:**
1. Criar `apps/web/src/server/functions/reservations.ts`:
   - `createReservation` server function
   - `updateReservation` server function
   - `cancelReservation` server function
2. Validar entrada com Zod
3. Chamar domain logic
4. Estruturar resposta

**Output:**
- `apps/web/src/server/functions/reservations.ts`
- Zod schemas integrado

---

## Step 5: Security Auditor RBAC Enforcement

**Agent:** security-auditor

**Tarefas:**
1. Validar RBAC: member só cria proprias, staff pode gerenciar todas
2. Middleware requireRole em todas functions
3. Multi-tenant validation (account_id matching)
4. Audit logging em reservationChangeLogs

**Output:**
- RBAC guards implementados
- Audit middleware

---

## Step 6: Orchestrator Integration Testing

**Agent:** orchestrator

**Tarefas:**
1. Rodar todo test suite:
   - Unit tests ✓
   - Integration tests ✓
   - E2E race condition ✓
2. Validar TypeScript compila
3. Documentar arquitetura de reservas

**Output:**
- All tests verdes
- `ARCHITECTURE.md` — modulo reservas atualizado

---

## Checklist (Obrigatorio)

```
[ ] SELECT FOR UPDATE em transacoes (anti-overbooking)
[ ] Race condition testada (2 users simultâneo)
[ ] 12h rule validada
[ ] Entitlements validadas
[ ] Auditoria criada para cada mudanca
[ ] RBAC enforced
[ ] All tests passam
[ ] TypeScript compiles
[ ] Documentacao atualizada
```

---

## Proximo Passo

→ `/integrate-asaas` (Sprint 3)

---

**Created:** 2026-02-03
