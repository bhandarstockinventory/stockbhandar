import { pgTable, varchar, timestamp, uuid } from 'drizzle-orm/pg-core';
import { tenants } from './tenants';
import { users } from './users';

export const permission_grants = pgTable('permission_grants', {
  id: uuid('id').primaryKey(),
  tenantId: uuid('tenant_id').notNull().references(() => tenants.id),
  userId: uuid('user_id').notNull().references(() => users.id),
  permission: varchar('permission', { length: 100 }).notNull(), // e.g., 'catalog:products_write'
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull()
});
