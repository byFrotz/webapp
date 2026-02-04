---
name: reservations-engine
description: Motor transacional de reservas com anti-overbooking. SELECT FOR UPDATE, validacoes de entitlements, auditoria.
version: 1.0
keywords:
  - transactions
  - anti-overbooking
  - reservations
  - domain-logic
skills_for:
  - reservations-specialist
---

# Reservations Engine

## O que fazer

1. Criar `packages/domain/reservations.ts`
2. Implementar funcoes transacionais:
   - createReservationTransaction()
   - updateReservationTransaction()
   - cancelReservationTransaction()
3. Usar `BEGIN TRANSACTION + SELECT FOR UPDATE`
4. Validar entitlements (user tem direito?)
5. Registrar auditoria em reservationChangeLogs

## Padrão Transacao

```typescript
BEGIN TRANSACTION;
SELECT * FROM availability WHERE ... FOR UPDATE; // LOCK
CHECK capacity (reserved < capacity)
IF yes: INSERT reservation, UPDATE availability
IF no: ROLLBACK
COMMIT;
```

## Validacoes

- Entitlement: user tem direito a este tipo de slot?
- Capacidade: slot tem vaga?
- 12h rule: pode remarcar?
- Multi-tenant: account_id matches?

## Auditoria

Sempre criar entrada em reservationChangeLogs:
- action: 'created' | 'updated' | 'cancelled'
- fromValue, toValue (JSON)
- reason, changedBy, timestamp

Ver `reservations-specialist.md` para detalhes.

## Validacao

```bash
# Unit test: race condition
pytest tests/unit/reservations.test.ts
# Esperado: one reservation success, one fails (no overbooking)
```
