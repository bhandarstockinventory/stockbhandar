import { pgTable, varchar, timestamp, uuid, jsonb, integer } from 'drizzle-orm/pg-core';

export const snapshots = pgTable('snapshots', {
  id: uuid('id').primaryKey(),
  aggregateId: uuid('aggregate_id').notNull().unique(),
  aggregateType: varchar('aggregate_type', { length: 255 }).notNull(),
  state: jsonb('state').notNull(),
  version: integer('version').notNull().default(1),
  updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull()
});
