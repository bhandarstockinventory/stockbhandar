import { pgTable, varchar, timestamp, uuid, jsonb, text } from 'drizzle-orm/pg-core';
import { tenants } from '../platform/tenants';

export const outbox = pgTable('outbox', {
  id: uuid('id').primaryKey(),
  tenantId: uuid('tenant_id').references(() => tenants.id),
  aggregateId: uuid('aggregate_id').notNull(),
  aggregateType: varchar('aggregate_type', { length: 255 }).notNull(),
  eventType: varchar('event_type', { length: 255 }).notNull(),
  payload: jsonb('payload').notNull(),
  state: varchar('state', { length: 50 }).notNull().default('PENDING'), // PENDING, PROCESSED, FAILED
  error: text('error'),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  processedAt: timestamp('processed_at', { withTimezone: true })
});
