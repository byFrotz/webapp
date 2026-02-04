import {
  pgTable,
  uuid,
  varchar,
  boolean,
  timestamp,
  index
} from 'drizzle-orm/pg-core';

export const webhookEvents = pgTable('webhook_events', {
  id: uuid('id').primaryKey().defaultRandom(),
  eventId: varchar('event_id', { length: 255 }).unique().notNull(), // Asaas eventId (idempotency key)
  eventType: varchar('event_type', { length: 100 }).notNull(),
  processed: boolean('processed').default(false).notNull(),
  processedAt: timestamp('processed_at'),
  createdAt: timestamp('created_at').defaultNow().notNull()
}, (table) => ({
  eventIdIdx: index('webhook_events_event_id_idx').on(table.eventId),
  processedIdx: index('webhook_events_processed_idx').on(table.processed)
}));

export type WebhookEvent = typeof webhookEvents.$inferSelect;
