import {
  pgTable,
  uuid,
  varchar,
  timestamp,
  uniqueIndex,
  index
} from 'drizzle-orm/pg-core';
import { users } from './auth';

export const accounts = pgTable('accounts', {
  id: uuid('id').primaryKey().defaultRandom(),
  name: varchar('name', { length: 255 }).notNull(),
  slug: varchar('slug', { length: 100 }).unique().notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull()
});

export const accountMembers = pgTable('account_members', {
  id: uuid('id').primaryKey().defaultRandom(),
  accountId: uuid('account_id')
    .references(() => accounts.id, { onDelete: 'cascade' })
    .notNull(),
  userId: uuid('user_id')
    .references(() => users.id, { onDelete: 'cascade' })
    .notNull(),
  role: varchar('role', { length: 50 }).default('member').notNull(), // member | staff | admin (account-level)
  createdAt: timestamp('created_at').defaultNow().notNull()
}, (table) => ({
  uniqIdx: uniqueIndex('account_members_uniq_idx').on(table.accountId, table.userId),
  accountIdx: index('account_members_account_idx').on(table.accountId),
  userIdx: index('account_members_user_idx').on(table.userId)
}));

export type Account = typeof accounts.$inferSelect;
export type AccountMember = typeof accountMembers.$inferSelect;
