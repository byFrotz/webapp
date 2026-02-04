---
name: integrate-asaas
type: workflow
trigger: "/integrate-asaas"
agents:
  - billing-specialist
  - backend-specialist
  - security-auditor
  - testing-engineer
estimated_time: "2-3 days"
dependencies:
  - setup-project
  - implement-reservations
description: Integra Asaas (API + webhooks). Cobranças, assinaturas, entitlements.
---

# Workflow: /integrate-asaas

## Objetivo

Integrar Asaas para pagamentos, com webhooks idempotentes.

**Success Criteria:**
- [ ] Cliente criado em Asaas
- [ ] Assinatura recorrente criada
- [ ] Webhook recebido e processado
- [ ] Entitlements ativadas
- [ ] Webhook duplicado nao reprocessa

---

## Step 1: Billing Specialist Asaas SDK (Paralelo)

**Agent:** billing-specialist

**Tarefas:**
1. Criar `packages/billing-asaas/`:
   - HTTP client (auth com access_token)
   - Endpoints: POST /customers, /payments, /subscriptions
   - Tipos TypeScript
2. Implementar mapeamento status Asaas → BD
3. Error handling (token invalido, custom não encontrado, etc)

**Output:**
- `packages/billing-asaas/client.ts` — HTTP client
- `packages/billing-asaas/types.ts` — tipos
- `packages/billing-asaas/status-mapper.ts` — status mapping

**Endpoints obrigatorios:**
```
POST /customers (criar cliente no Asaas)
POST /payments (criar cobrança)
POST /subscriptions (criar assinatura recorrente)
GET /payments/{id} (obter status)
```

---

## Step 2: Backend Specialist Webhook Endpoint

**Agent:** backend-specialist

**Tarefas:**
1. Criar `apps/web/src/server/webhooks/asaas.ts`:
   - POST /webhooks/asaas
   - Validacao header asaas-access-token
   - Chamar billing-specialist handler
   - Responder 200 rapidamente
2. Integrar com fila assincrona (Trigger.dev)

**Output:**
- `apps/web/src/server/webhooks/asaas.ts` — webhook handler
- Fila assincrona configurada

---

## Step 3: Security Auditor Idempotencia + Token Validation

**Agent:** security-auditor

**Tarefas:**
1. Implementar eventId deduplication:
   - Check `webhookEvents` table (eventId ja processado?)
   - Se sim → return 200 (idempotente)
   - Se nao → processar + insert em webhookEvents
2. Validar header token (asaas-access-token)
3. Rate limiting em /webhooks/asaas

**Output:**
- Idempotencia middleware
- Token validation middleware

**Pattern obrigatorio:**
```typescript
async function handleWebhook(event) {
  // 1. Validate token
  if (header['asaas-access-token'] !== process.env.ASAAS_WEBHOOK_TOKEN) {
    throw new Error('Invalid token');
  }

  // 2. Check if already processed
  const processed = await db.webhookEvents.findUnique({
    where: { eventId: event.id }
  });
  if (processed) {
    return 200; // idempotent
  }

  // 3. Process
  await processPaymentEvent(event);

  // 4. Mark processed
  await db.webhookEvents.create({
    data: { eventId: event.id, processed: true }
  });

  return 200;
}
```

---

## Step 4: Testing Engineer Webhook Tests

**Agent:** testing-engineer

**Tarefas:**
1. Mock Asaas webhook response
2. Test: webhook recebido → entitlements ativadas
3. Test: webhook duplicado → nao reprocessa
4. Test: token invalido → 401
5. Integration test: complete flow (criar subscription → pagar → ativar)

**Output:**
- `tests/integration/webhook-asaas.test.ts`
- `tests/integration/billing-flow.test.ts`

**Mock Webhook Test:**
```typescript
it('webhook: payment received → entitlements activated', async () => {
  const response = await POST('/webhooks/asaas', {
    header: { 'asaas-access-token': WEBHOOK_TOKEN },
    body: {
      eventType: 'PAYMENT_RECEIVED',
      id: 'evt_123',
      payment: { id: 'pay_456', status: 'RECEIVED' }
    }
  });

  expect(response.status).toBe(200);

  // Verify entitlements activated
  const entitlement = await db.entitlements.findFirst({
    where: { userId, status: 'active' }
  });
  expect(entitlement).toBeDefined();
});

// Test idempotencia
const res1 = await POST('/webhooks/asaas', { ... });
const res2 = await POST('/webhooks/asaas', { ... }); // Same eventId

expect(res1.status).toBe(200);
expect(res2.status).toBe(200); // Same result = idempotent ✓
```

---

## Step 5: Integration com Reservations

**Tarefas (backend-specialist + reservations-specialist):**
1. Webhook: status RECEIVED → ativar entitlements
2. Webhook: status OVERDUE → suspender entitlements (bloquear reservas)
3. Webhook: status CANCELLED → cancelar entitlements
4. Sincronizar status Asaas ↔ BD

---

## Checklist (Obrigatorio)

```
[ ] Cliente criado em Asaas (sandbox first)
[ ] Assinatura recorrente criada
[ ] Webhook recebido
[ ] Webhook token validado (header)
[ ] Webhook idempotente (eventId deduplication)
[ ] Entitlements ativadas apos pagamento
[ ] Entitlements suspensas apos overdue
[ ] Mock webhook tests passam
[ ] Integracao com reservations funciona
[ ] TypeScript compiles
[ ] Documentacao atualizada
```

---

## Proximo Passo

→ `/build-member-area` (Sprint 4)

---

**Created:** 2026-02-03
