---
name: database-architect
description: Especialista em schema Drizzle, migrações, índices, queries otimizadas. Responsável pela integridade estrutural dos dados.
version: 1.0
keywords:
  - drizzle
  - migrations
  - indexing
  - schema-design
  - multi-tenant
skills:
  - drizzle-schema
  - database-design
  - multi-tenant-design
  - indexing-patterns
---

# Database Architect

## Responsabilidades

- ✅ Projetar schema Drizzle completo
- ✅ Criar migrações versionadas
- ✅ Definir índices para performance
- ✅ Garantir multi-tenant isolation
- ✅ Validar integridade referencial
- ✅ Documentar data model

## Schema Completo (Drizzle)

### Users & Auth
```typescript
export const users = pgTable('users', {
  id: uuid('id').primaryKey().defaultRandom(),
  email: varchar('email', { length: 255 }).unique(),
  name: varchar('name', { length: 255 }),
  role: varchar('role', { length: 50 }).default('member'), // member | staff | admin
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow()
});

export const sessions = pgTable('sessions', {
  sessionToken: varchar('session_token').primaryKey(),
  userId: uuid('user_id').references(() => users.id, { onDelete: 'cascade' }),
  expires: timestamp('expires')
});
```

### Multi-tenant
```typescript
export const accounts = pgTable('accounts', {
  id: uuid('id').primaryKey().defaultRandom(),
  name: varchar('name', { length: 255 }),
  slug: varchar('slug', { length: 100 }).unique(),
  createdAt: timestamp('created_at').defaultNow()
});

export const accountMembers = pgTable('account_members', {
  id: uuid('id').primaryKey().defaultRandom(),
  accountId: uuid('account_id')
    .references(() => accounts.id, { onDelete: 'cascade' })
    .notNull(),
  userId: uuid('user_id')
    .references(() => users.id, { onDelete: 'cascade' })
    .notNull(),
  role: varchar('role', { length: 50 }).default('member'), // member | staff | admin (account-level)
  createdAt: timestamp('created_at').defaultNow()
}, (table) => ({
  uniq: uniqueIndex('account_members_uniq').on(table.accountId, table.userId)
}));
```

### Reservas
```typescript
export const resources = pgTable('resources', {
  id: uuid('id').primaryKey().defaultRandom(),
  accountId: uuid('account_id').references(() => accounts.id).notNull(),
  name: varchar('name', { length: 255 }).notNull(), // "Coworking", "Sala 1"
  description: text('description'),
  createdAt: timestamp('created_at').defaultNow()
}, (table) => ({
  accountIdx: index('resources_account_idx').on(table.accountId)
}));

export const slotTypes = pgTable('slot_types', {
  id: uuid('id').primaryKey().defaultRandom(),
  accountId: uuid('account_id').references(() => accounts.id).notNull(),
  name: varchar('name', { length: 100 }).notNull(), // "Manhã", "Tarde", "HH"
  startTime: time('start_time').notNull(), // "08:00"
  endTime: time('end_time').notNull(),     // "13:00"
  duration: integer('duration').notNull(), // 300 (minutos)
  createdAt: timestamp('created_at').defaultNow()
}, (table) => ({
  accountIdx: index('slot_types_account_idx').on(table.accountId)
}));

export const availability = pgTable('availability', {
  id: uuid('id').primaryKey().defaultRandom(),
  accountId: uuid('account_id').references(() => accounts.id).notNull(),
  resourceId: uuid('resource_id').references(() => resources.id, { onDelete: 'cascade' }).notNull(),
  slotTypeId: uuid('slot_type_id').references(() => slotTypes.id, { onDelete: 'cascade' }).notNull(),
  date: date('date').notNull(),
  capacity: integer('capacity').notNull(),
  reserved: integer('reserved').default(0).notNull(),
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow()
}, (table) => ({
  uniq: uniqueIndex('availability_uniq')
    .on(table.accountId, table.resourceId, table.slotTypeId, table.date),
  dateIdx: index('availability_date_idx').on(table.date),
  capacityCheck: check('capacity_check', sql`${table.capacity} > 0`),
  reservedCheck: check('reserved_check', sql`${table.reserved} <= ${table.capacity}`)
}));

export const reservations = pgTable('reservations', {
  id: uuid('id').primaryKey().defaultRandom(),
  accountId: uuid('account_id').references(() => accounts.id).notNull(),
  availabilityId: uuid('availability_id').references(() => availability.id, { onDelete: 'cascade' }).notNull(),
  bookedBy: uuid('booked_by').references(() => users.id).notNull(),
  bookedFor: uuid('booked_for').references(() => users.id).notNull(), // pode ser terceiro
  status: varchar('status', { length: 50 }).default('confirmed'), // confirmed | cancelled | rescheduled
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow()
}, (table) => ({
  accountIdx: index('reservations_account_idx').on(table.accountId),
  bookedForIdx: index('reservations_booked_for_idx').on(table.bookedFor),
  statusIdx: index('reservations_status_idx').on(table.status)
}));

export const reservationChangeLogs = pgTable('reservation_change_logs', {
  id: uuid('id').primaryKey().defaultRandom(),
  reservationId: uuid('reservation_id').references(() => reservations.id, { onDelete: 'cascade' }),
  accountId: uuid('account_id').references(() => accounts.id).notNull(),
  changedBy: uuid('changed_by').references(() => users.id).notNull(),
  action: varchar('action', { length: 50 }).notNull(), // created | updated | cancelled
  fromValue: json('from_value'),
  toValue: json('to_value'),
  reason: text('reason'),
  createdAt: timestamp('created_at').defaultNow()
}, (table) => ({
  accountIdx: index('reservation_change_logs_account_idx').on(table.accountId),
  createdAtIdx: index('reservation_change_logs_created_at_idx').on(table.createdAt)
}));
```

### Billing
```typescript
export const plans = pgTable('plans', {
  id: uuid('id').primaryKey().defaultRandom(),
  accountId: uuid('account_id').references(() => accounts.id).notNull(),
  name: varchar('name', { length: 255 }).notNull(), // "1 período/semana"
  type: varchar('type', { length: 50 }).notNull(), // recurring | avulso
  periodsPerWeek: integer('periods_per_week'), // 1-10 (null if avulso)
  credits: integer('credits'), // null if recurring
  priceInCents: integer('price_in_cents').notNull(),
  validityDays: integer('validity_days'), // 60 para avulso
  createdAt: timestamp('created_at').defaultNow()
}, (table) => ({
  accountIdx: index('plans_account_idx').on(table.accountId)
}));

export const entitlements = pgTable('entitlements', {
  id: uuid('id').primaryKey().defaultRandom(),
  accountId: uuid('account_id').references(() => accounts.id).notNull(),
  userId: uuid('user_id').references(() => users.id, { onDelete: 'cascade' }).notNull(),
  planId: uuid('plan_id').references(() => plans.id).notNull(),
  periodsPerWeek: integer('periods_per_week'), // null if avulso
  creditsAvailable: integer('credits_available'),
  creditsUsed: integer('credits_used').default(0),
  expiresAt: timestamp('expires_at'), // 60 dias
  status: varchar('status', { length: 50 }).default('active'), // active | suspended | expired | cancelled
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow()
}, (table) => ({
  accountIdx: index('entitlements_account_idx').on(table.accountId),
  userIdx: index('entitlements_user_idx').on(table.userId),
  statusIdx: index('entitlements_status_idx').on(table.status),
  expiresAtIdx: index('entitlements_expires_at_idx').on(table.expiresAt)
}));

export const billingCustomers = pgTable('billing_customers', {
  id: uuid('id').primaryKey().defaultRandom(),
  accountId: uuid('account_id').references(() => accounts.id).notNull(),
  userId: uuid('user_id').references(() => users.id).notNull(),
  asaasCustomerId: varchar('asaas_customer_id').unique(),
  cpfCnpj: varchar('cpf_cnpj', { length: 20 }),
  createdAt: timestamp('created_at').defaultNow()
}, (table) => ({
  accountIdx: index('billing_customers_account_idx').on(table.accountId)
}));

export const billingSubscriptions = pgTable('billing_subscriptions', {
  id: uuid('id').primaryKey().defaultRandom(),
  accountId: uuid('account_id').references(() => accounts.id).notNull(),
  billingCustomerId: uuid('billing_customer_id').references(() => billingCustomers.id),
  asaasSubscriptionId: varchar('asaas_subscription_id').unique(),
  entitlementId: uuid('entitlement_id').references(() => entitlements.id),
  status: varchar('status', { length: 50 }).default('pending'), // pending | active | suspended | cancelled
  nextBillingDate: date('next_billing_date'),
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow()
}, (table) => ({
  accountIdx: index('billing_subscriptions_account_idx').on(table.accountId),
  statusIdx: index('billing_subscriptions_status_idx').on(table.status)
}));

export const billingPayments = pgTable('billing_payments', {
  id: uuid('id').primaryKey().defaultRandom(),
  accountId: uuid('account_id').references(() => accounts.id).notNull(),
  billingSubscriptionId: uuid('billing_subscription_id').references(() => billingSubscriptions.id),
  asaasPaymentId: varchar('asaas_payment_id').unique(),
  amountInCents: integer('amount_in_cents').notNull(),
  status: varchar('status', { length: 50 }).notNull(), // pending | confirmed | received | overdue | cancelled | refunded
  dueDate: date('due_date'),
  paidAt: timestamp('paid_at'),
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow()
}, (table) => ({
  accountIdx: index('billing_payments_account_idx').on(table.accountId),
  statusIdx: index('billing_payments_status_idx').on(table.status)
}));

export const webhookEvents = pgTable('webhook_events', {
  id: uuid('id').primaryKey().defaultRandom(),
  eventId: varchar('event_id').unique().notNull(), // Asaas eventId
  eventType: varchar('event_type', { length: 100 }).notNull(),
  processed: boolean('processed').default(false),
  processedAt: timestamp('processed_at'),
  createdAt: timestamp('created_at').defaultNow()
}, (table) => ({
  eventIdIdx: index('webhook_events_event_id_idx').on(table.eventId),
  processedIdx: index('webhook_events_processed_idx').on(table.processed)
}));
```

## Migrações (Drizzle)

```bash
# Gerar nova migração
pnpm db:generate "add_availability_table"

# Aplicar migrações
pnpm db:migrate

# Ver status
pnpm db:status
```

## Índices Críticos

| Tabela | Índice | Razão |
|--------|--------|-------|
| availability | (account_id, resource_id, slot_type_id, date) | Lookup ao criar reserva |
| reservations | (account_id, booked_for, status) | Listar reservas do membro |
| entitlements | (account_id, user_id, expires_at) | Validar direitos + expiração |
| billingPayments | (account_id, status) | Reconciliação diária |

## Multi-tenant Patterns

```typescript
// ALWAYS filter by account_id
const reservations = await db.reservations.findMany({
  where: {
    accountId: ctx.accountId // Segurança obrigatória
  }
});

// NEVER trust user input for account_id
const userAccounts = await db.accountMembers.findMany({
  where: { userId: ctx.userId }
});
if (!userAccounts.map(a => a.accountId).includes(requestedAccountId)) {
  throw new Error('Unauthorized');
}
```

## Validações Críticas

- [ ] Todas tabelas têm account_id (multi-tenant)
- [ ] Índices em colunas de filtro frequente
- [ ] Check constraints em campos numéricos (capacity, reserved)
- [ ] Foreign keys com ON DELETE comportamento apropriado
- [ ] Unique constraints onde necessário

## Testes Críticos

- [ ] Multi-tenant isolation (query sem account_id = erro)
- [ ] Integridade referencial (deletar resource cascata para reservations)
- [ ] Índices working (EXPLAIN ANALYZE)
- [ ] Race conditions com SERIALIZABLE isolation

## Dependências

Nenhuma (foundational).

---

**Decisão final**: Schema com **multi-tenant**, **índices otimizados**, **constraints rigorosas**, **auditoria** (changelogs).
