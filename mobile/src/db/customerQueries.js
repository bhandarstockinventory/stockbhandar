import { getDB } from './database';
import * as Crypto from 'expo-crypto';

/**
 * Get all customers from local SQLite.
 */
export const getCustomers = async () => {
  const db = getDB();
  return await db.getAllAsync(
    `SELECT * FROM customers WHERE sync_status != 'deleted' ORDER BY name ASC`
  );
};

/**
 * Get a single customer by ID.
 */
export const getCustomerById = async (id) => {
  const db = getDB();
  return await db.getFirstAsync(`SELECT * FROM customers WHERE id = ?`, [id]);
};

/**
 * Search customers by name or phone.
 */
export const searchCustomers = async (query) => {
  const db = getDB();
  const q = `%${query.toLowerCase()}%`;
  return await db.getAllAsync(
    `SELECT * FROM customers WHERE (LOWER(name) LIKE ? OR phone LIKE ?) AND sync_status != 'deleted' ORDER BY name ASC`,
    [q, q]
  );
};

/**
 * Create a new customer locally.
 */
export const createCustomer = async ({ name, phone }) => {
  const db = getDB();
  const id = Crypto.randomUUID();
  const now = new Date().toISOString();
  
  await db.runAsync(
    `INSERT INTO customers (id, name, phone, balance, updated_at, sync_status)
     VALUES (?, ?, ?, 0, ?, 'pending')`,
    [id, name, phone || null, now]
  );

  return { id, name, phone, balance: 0, updated_at: now };
};

/**
 * Upsert a batch of customers from the server (used during sync).
 */
export const upsertCustomers = async (customers) => {
  const db = getDB();
  for (const c of customers) {
    await db.runAsync(
      `INSERT OR REPLACE INTO customers (id, remote_id, name, phone, balance, updated_at, sync_status)
       VALUES (?, ?, ?, ?, ?, ?, 'synced')`,
      [
        c.id?.toString() || c.remote_id?.toString(),
        c.id?.toString(),
        c.name,
        c.phone || null,
        c.balance || 0,
        c.updated_at || new Date().toISOString(),
      ]
    );
  }
};

/**
 * Update customer balance locally.
 */
export const updateCustomerBalance = async (id, newBalance) => {
  const db = getDB();
  await db.runAsync(
    `UPDATE customers SET balance = ?, updated_at = ?, sync_status = 'pending' WHERE id = ?`,
    [newBalance, new Date().toISOString(), id]
  );
};
