---
name: asaas-integration
description: SDK para integrar Asaas (pagamentos). Clientes, assinaturas, webhooks, idempotencia.
version: 1.0
keywords:
  - asaas
  - api
  - webhooks
  - payments
skills_for:
  - billing-specialist
---

# Asaas Integration

## O que fazer

1. Criar `packages/billing-asaas/` com cliente HTTP
2. Implementar endpoints criticos:
   - POST /customers (criar cliente)
   - POST /payments (criar cobranca)
   - POST /subscriptions (criar assinatura)
   - GET /payments/{id} (status)
3. Criar handler webhook: `POST /webhooks/asaas`
4. Implementar idempotencia (eventId deduplication)

## Endpoints Criticos

### Criar cliente
```
POST https://api.asaas.com/v3/customers
Header: access_token: {API_KEY}
Body: { name, email, cpfCnpj, phone, ... }
```

### Criar assinatura (recorrente)
```
POST https://api.asaas.com/v3/subscriptions
Body: { customerId, value, cycle: 'MONTHLY', ... }
```

### Webhook (inbound)
```
POST /webhooks/asaas
Header: asaas-access-token: {WEBHOOK_TOKEN}
Body: { eventType: 'PAYMENT_RECEIVED', id, payment: {...} }
```

## Idempotencia

**Registro de eventos processados:**
- Tabela: webhookEvents (eventId, eventType, processed)
- Logica: if already processed, return 200 (idempotente)

## Erros Comuns

- Token invalido → 401
- Custom nao encontrado → 404
- Valor invalido → 400

Ver `billing-specialist.md` para detalhes.

## Validacao

```bash
# Mock webhook test
curl -X POST http://localhost:3000/webhooks/asaas \
  -H "asaas-access-token: test-token" \
  -H "Content-Type: application/json" \
  -d '{"eventType":"PAYMENT_RECEIVED","id":"evt_123"}'
# Esperado: 200 OK (first time), 200 OK (second time - idempotente)
```
