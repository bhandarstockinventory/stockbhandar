import { pgTable, varchar, timestamp, uuid, jsonb, bigserial } from 'drizzle-orm/pg-core';

export const events = pgTable('events', {
  id: uuid('id').primaryKey(),
  type: varchar('type', { length: 255 }).notNull(), // e.g. 'SaleCompleted'
  aggregateId: uuid('aggregate_id').notNull(),
  aggregateType: varchar('aggregate_type', { length: 255 }).notNull(), // e.g. 'Sale'
  payload: jsonb('payload').notNull(),
  metadata: jsonb('metadata').notNull(),
  serverSequence: bigserial('server_sequence', { mode: 'bigint' }).notNull(), // ordering BIGINT sequence
  occurredAt: timestamp('occurred_at', { withTimezone: true }).notNull().defaultNow()
});
