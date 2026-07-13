import { pgTable, varchar, timestamp, uuid, boolean, numeric, uniqueIndex } from 'drizzle-orm/pg-core';
import { tenants } from '../platform/tenants';
import { journals } from './journals';

export const ledger_accounts = pgTable('ledger_accounts', {
  id: uuid('id').primaryKey(),
  tenantId: uuid('tenant_id').notNull().references(() => tenants.id),
  name: varchar('name', { length: 255 }).notNull(),
  code: varchar('code', { length: 100 }).notNull(), // ASSET-CASH, REV-POS
  type: varchar('type', { length: 50 }).notNull(), // ASSET, LIABILITY, EQUITY, REVENUE, EXPENSE
  isActive: boolean('is_active').notNull().default(true),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull()
}, (table) => {
  return {
    codeIdx: uniqueIndex('idx_ledger_accounts_code').on(table.tenantId, table.code)
  };
});

export const ledger_entries = pgTable('ledger_entries', {
  id: uuid('id').primaryKey(),
  tenantId: uuid('tenant_id').notNull().references(() => tenants.id),
  journalId: uuid('journal_id').notNull().references(() => journals.id, { onDelete: 'cascade' }),
  accountId: uuid('account_id').notNull().references(() => ledger_accounts.id),
  type: varchar('type', { length: 10 }).notNull(), // DEBIT, CREDIT
  amount: numeric('amount', { precision: 19, scale: 4 }).notNull(),
  occurredAt: timestamp('occurred_at', { withTimezone: true }).defaultNow().notNull()
});
