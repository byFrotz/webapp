---
name: drizzle-schema
description: Schema Drizzle completo para Cazamais. Entidades para reservas, billing, multi-tenant, com indices e constraints criticos.
version: 1.0
keywords:
  - drizzle-orm
  - postgresql
  - schema
  - migrations
skills_for:
  - database-architect
---

# Drizzle Schema

## O que fazer

1. Criar `packages/db/schema.ts` com todas tabelas
2. Gerar primeira migracao: `pnpm db:generate "initial_schema"`
3. Validar constraints e indices
4. Criar seed basico (recursos, slots)

## Tabelas Principais

### Users & Auth (foundational)
- users (id, email, name, role)
- sessions (sessionToken, userId, expires)

### Multi-tenant
- accounts (id, name, slug)
- accountMembers (accountId, userId, role)

### Reservas
- resources (accountId, name, description)
- slotTypes (accountId, name, startTime, endTime, duration)
- availability (accountId, resourceId, slotTypeId, date, capacity, reserved)
- reservations (accountId, availabilityId, bookedBy, bookedFor, status)
- reservationChangeLogs (auditoria)

### Billing
- plans (accountId, type, priceInCents, validityDays)
- entitlements (userId, planId, periodsPerWeek, creditsAvailable, expiresAt)
- billingCustomers (userId, asaasCustomerId)
- billingSubscriptions (billingCustomerId, asaasSubscriptionId, status)
- billingPayments (billingSubscriptionId, asaasPaymentId, status, dueDate)
- webhookEvents (eventId, eventType, processed) - idempotencia

## Indices Criticos

- availability: (accountId, resourceId, slotTypeId, date)
- reservations: (accountId, bookedFor, status)
- entitlements: (accountId, user_id, expires_at)
- billingPayments: (accountId, status)

## Constraints

- availability: capacity > 0, reserved <= capacity
- reservations: unique constraint (nao duplicar mesma reserva)

## Referencias

Ver `database-architect.md` para detalhes completos do schema.

## Validacao

```bash
pnpm db:migrate
# Sucesso = schema rodando em Neon
```
