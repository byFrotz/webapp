import {
  pgTable,
  uuid,
  varchar,
  integer,
  timestamp,
  date,
  boolean,
  index
} from 'drizzle-orm/pg-core';
import { accounts } from './accounts';
import { users } from './auth';

export const plans = pgTable('plans', {
  id: uuid('id').primaryKey().defaultRandom(),
  accountId: uuid('account_id')
    .references(() => accounts.id, { onDelete: 'cascade' })
    .notNull(),
  name: varchar('name', { length: 255 }).notNull(), // "1 período/semana", "Avulso 5 créditos"
  type: varchar('type', { length: 50 }).notNull(), // recurring | avulso
  periodsPerWeek: integer('periods_per_week'), // 1-10 (null if avulso)
  credits: integer('credits'), // null if recurring, 1-10 if avulso
  priceInCents: integer('price_in_cents').notNull(),
  validityDays: integer('validity_days'), // 60 para avulso, null for recurring
  active: boolean('active').default(true).notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull()
}, (table) => ({
  accountIdx: index('plans_account_idx').on(table.accountId)
}));

export const entitlements = pgTable('entitlements', {
  id: uuid('id').primaryKey().defaultRandom(),
  accountId: uuid('account_id')
    .references(() => accounts.id, { onDelete: 'cascade' })
    .notNull(),
  userId: uuid('user_id')
    .references(() => users.id, { onDelete: 'cascade' })
    .notNull(),
  planId: uuid('plan_id')
    .references(() => plans.id, { onDelete: 'cascade' })
    .notNull(),
  periodsPerWeek: integer('periods_per_week'), // null if avulso
  creditsAvailable: integer('credits_available'), // null if recurring
  creditsUsed: integer('credits_used').default(0).notNull(),
  expiresAt: timestamp('expires_at'), // +60 dias para avulso
  status: varchar('status', { length: 50 }).default('active').notNull(), // active | suspended | expired | cancelled
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull()
}, (table) => ({
  accountIdx: index('entitlements_account_idx').on(table.accountId),
  userIdx: index('entitlements_user_idx').on(table.userId),
  statusIdx: index('entitlements_status_idx').on(table.status),
  expiresAtIdx: index('entitlements_expires_at_idx').on(table.expiresAt)
}));

export const billingCustomers = pgTable('billing_customers', {
  id: uuid('id').primaryKey().defaultRandom(),
  accountId: uuid('account_id')
    .references(() => accounts.id, { onDelete: 'cascade' })
    .notNull(),
  userId: uuid('user_id')
    .references(() => users.id, { onDelete: 'cascade' })
    .notNull(),
  asaasCustomerId: varchar('asaas_customer_id', { length: 255 }).unique(),
  cpfCnpj: varchar('cpf_cnpj', { length: 20 }),
  createdAt: timestamp('created_at').defaultNow().notNull()
}, (table) => ({
  accountIdx: index('billing_customers_account_idx').on(table.accountId),
  userIdx: index('billing_customers_user_idx').on(table.userId)
}));

export const billingSubscriptions = pgTable('billing_subscriptions', {
  id: uuid('id').primaryKey().defaultRandom(),
  accountId: uuid('account_id')
    .references(() => accounts.id, { onDelete: 'cascade' })
    .notNull(),
  billingCustomerId: uuid('billing_customer_id')
    .references(() => billingCustomers.id, { onDelete: 'cascade' })
    .notNull(),
  asaasSubscriptionId: varchar('asaas_subscription_id', { length: 255 }).unique(),
  entitlementId: uuid('entitlement_id')
    .references(() => entitlements.id, { onDelete: 'set null' }),
  status: varchar('status', { length: 50 }).default('pending').notNull(), // pending | active | suspended | cancelled
  nextBillingDate: date('next_billing_date'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull()
}, (table) => ({
  accountIdx: index('billing_subscriptions_account_idx').on(table.accountId),
  statusIdx: index('billing_subscriptions_status_idx').on(table.status),
  customerIdx: index('billing_subscriptions_customer_idx').on(table.billingCustomerId)
}));

export const billingPayments = pgTable('billing_payments', {
  id: uuid('id').primaryKey().defaultRandom(),
  accountId: uuid('account_id')
    .references(() => accounts.id, { onDelete: 'cascade' })
    .notNull(),
  billingSubscriptionId: uuid('billing_subscription_id')
    .references(() => billingSubscriptions.id, { onDelete: 'set null' }),
  asaasPaymentId: varchar('asaas_payment_id', { length: 255 }).unique(),
  amountInCents: integer('amount_in_cents').notNull(),
  status: varchar('status', { length: 50 }).notNull(), // pending | confirmed | received | overdue | cancelled | refunded
  dueDate: date('due_date'),
  paidAt: timestamp('paid_at'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull()
}, (table) => ({
  accountIdx: index('billing_payments_account_idx').on(table.accountId),
  statusIdx: index('billing_payments_status_idx').on(table.status),
  dueDateIdx: index('billing_payments_due_date_idx').on(table.dueDate)
}));

export type Plan = typeof plans.$inferSelect;
export type Entitlement = typeof entitlements.$inferSelect;
export type BillingCustomer = typeof billingCustomers.$inferSelect;
export type BillingSubscription = typeof billingSubscriptions.$inferSelect;
export type BillingPayment = typeof billingPayments.$inferSelect;
