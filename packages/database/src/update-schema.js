const fs = require('fs');
const path = require('path');

const schemaPath = path.join(__dirname, 'schema.ts');
let code = fs.readFileSync(schemaPath, 'utf-8');

// Add uuid and jsonb to imports
code = code.replace(/import {([^}]+)} from "drizzle-orm\/pg-core";/, (match, group) => {
  if (!group.includes('uuid')) group += ', uuid';
  if (!group.includes('jsonb')) group += ', jsonb';
  return `import {${group}} from "drizzle-orm/pg-core";`;
});

// Helper function to replace serial ID with UUID and all its foreign keys
function changeToUuid(tableName, fks) {
  // Replace primary key
  const pkRegex = new RegExp(`export const ${tableName} = pgTable\\("${tableName}", {\\s+id: serial\\("id"\\)\\.primaryKey\\(\\),`, 'g');
  code = code.replace(pkRegex, `export const ${tableName} = pgTable("${tableName}", {\n  id: uuid("id").primaryKey(),`);

  // Replace foreign keys
  for (const fk of fks) {
    const fkRegex = new RegExp(`${fk.colName}: integer\\("${fk.dbColName}"\\)`, 'g');
    code = code.replace(fkRegex, `${fk.colName}: uuid("${fk.dbColName}")`);
  }
}

changeToUuid('products', [
  { colName: 'productId', dbColName: 'product_id' }
]);

changeToUuid('customers', [
  { colName: 'customerId', dbColName: 'customer_id' }
]);

changeToUuid('sales', [
  { colName: 'saleId', dbColName: 'sale_id' }
]);

// Special case for inventory_transactions which is currently varchar
const itPkRegex = /export const inventory_transactions = pgTable\("inventory_transactions", {\s+id: varchar\("id", { length: 50 }\)\.primaryKey\(\),/;
code = code.replace(itPkRegex, 'export const inventory_transactions = pgTable("inventory_transactions", {\n  id: uuid("id").primaryKey(),');

const itFkRegex = /businessTransactionId: varchar\("business_transaction_id", { length: 50 }\)/g;
code = code.replace(itFkRegex, 'businessTransactionId: uuid("business_transaction_id")');

// Add events table
if (!code.includes('export const events')) {
  code += `\n
// --- EVENT STORE ---

export const events = pgTable("events", {
  id: uuid("id").primaryKey(),
  type: varchar("type", { length: 255 }).notNull(),
  aggregateId: uuid("aggregate_id").notNull(),
  aggregateType: varchar("aggregate_type", { length: 255 }).notNull(),
  payload: jsonb("payload").notNull(),
  timestamp: timestamp("timestamp", { withTimezone: true }).notNull(),
  serverSequence: serial("server_sequence").notNull(),
  deviceId: varchar("device_id", { length: 255 }),
});
`;
}

fs.writeFileSync(schemaPath, code);
console.log('Schema updated successfully');
