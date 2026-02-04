import {
  pgTable,
  uuid,
  varchar,
  text,
  timestamp,
  date,
  time,
  integer,
  index,
  uniqueIndex,
  check,
  json
} from 'drizzle-orm/pg-core';
import { sql } from 'drizzle-orm';
import { accounts } from './accounts';
import { users } from './auth';

export const resources = pgTable('resources', {
  id: uuid('id').primaryKey().defaultRandom(),
  accountId: uuid('account_id')
    .references(() => accounts.id, { onDelete: 'cascade' })
    .notNull(),
  name: varchar('name', { length: 255 }).notNull(),
  description: text('description'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull()
}, (table) => ({
  accountIdx: index('resources_account_idx').on(table.accountId)
}));

export const slotTypes = pgTable('slot_types', {
  id: uuid('id').primaryKey().defaultRandom(),
  accountId: uuid('account_id')
    .references(() => accounts.id, { onDelete: 'cascade' })
    .notNull(),
  name: varchar('name', { length: 100 }).notNull(), // "Manhã", "Tarde", "HH"
  startTime: time('start_time').notNull(), // "08:00", "13:00", "18:00"
  endTime: time('end_time').notNull(), // "13:00", "18:00", "20:00"
  duration: integer('duration').notNull(), // 300 (minutos para manhã/tarde), 120 (HH)
  createdAt: timestamp('created_at').defaultNow().notNull()
}, (table) => ({
  accountIdx: index('slot_types_account_idx').on(table.accountId)
}));

export const availability = pgTable('availability', {
  id: uuid('id').primaryKey().defaultRandom(),
  accountId: uuid('account_id')
    .references(() => accounts.id, { onDelete: 'cascade' })
    .notNull(),
  resourceId: uuid('resource_id')
    .references(() => resources.id, { onDelete: 'cascade' })
    .notNull(),
  slotTypeId: uuid('slot_type_id')
    .references(() => slotTypes.id, { onDelete: 'cascade' })
    .notNull(),
  date: date('date').notNull(),
  capacity: integer('capacity').notNull(),
  reserved: integer('reserved').default(0).notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull()
}, (table) => ({
  uniqIdx: uniqueIndex('availability_uniq_idx')
    .on(table.accountId, table.resourceId, table.slotTypeId, table.date),
  dateIdx: index('availability_date_idx').on(table.date),
  resourceDateIdx: index('availability_resource_date_idx').on(table.resourceId, table.date),
  capacityCheck: check('capacity_check', sql`${table.capacity} > 0`),
  reservedCheck: check('reserved_check', sql`${table.reserved} >= 0 AND ${table.reserved} <= ${table.capacity}`)
}));

export const reservations = pgTable('reservations', {
  id: uuid('id').primaryKey().defaultRandom(),
  accountId: uuid('account_id')
    .references(() => accounts.id, { onDelete: 'cascade' })
    .notNull(),
  availabilityId: uuid('availability_id')
    .references(() => availability.id, { onDelete: 'cascade' })
    .notNull(),
  bookedBy: uuid('booked_by')
    .references(() => users.id, { onDelete: 'cascade' })
    .notNull(),
  bookedFor: uuid('booked_for')
    .references(() => users.id, { onDelete: 'cascade' })
    .notNull(), // pode ser terceiro (convidado)
  status: varchar('status', { length: 50 }).default('confirmed').notNull(), // confirmed | cancelled | rescheduled
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull()
}, (table) => ({
  accountIdx: index('reservations_account_idx').on(table.accountId),
  bookedForIdx: index('reservations_booked_for_idx').on(table.bookedFor),
  statusIdx: index('reservations_status_idx').on(table.status),
  availabilityIdx: index('reservations_availability_idx').on(table.availabilityId)
}));

export const reservationChangeLogs = pgTable('reservation_change_logs', {
  id: uuid('id').primaryKey().defaultRandom(),
  reservationId: uuid('reservation_id')
    .references(() => reservations.id, { onDelete: 'cascade' }),
  accountId: uuid('account_id')
    .references(() => accounts.id, { onDelete: 'cascade' })
    .notNull(),
  changedBy: uuid('changed_by')
    .references(() => users.id, { onDelete: 'cascade' })
    .notNull(),
  action: varchar('action', { length: 50 }).notNull(), // created | updated | cancelled | rescheduled
  fromValue: json('from_value'),
  toValue: json('to_value'),
  reason: text('reason'),
  createdAt: timestamp('created_at').defaultNow().notNull()
}, (table) => ({
  accountIdx: index('reservation_change_logs_account_idx').on(table.accountId),
  reservationIdx: index('reservation_change_logs_reservation_idx').on(table.reservationId),
  createdAtIdx: index('reservation_change_logs_created_at_idx').on(table.createdAt)
}));

export type Resource = typeof resources.$inferSelect;
export type SlotType = typeof slotTypes.$inferSelect;
export type Availability = typeof availability.$inferSelect;
export type Reservation = typeof reservations.$inferSelect;
export type ReservationChangeLog = typeof reservationChangeLogs.$inferSelect;
