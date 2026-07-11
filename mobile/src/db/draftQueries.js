import { getDB } from './database';
import * as Crypto from 'expo-crypto';

/**
 * Retrieve all draft sales, joining customer names if customer_id exists.
 */
export const getDrafts = async () => {
  const db = getDB();
  return await db.getAllAsync(`
    SELECT ds.*, c.name AS customer_name 
    FROM draft_sales ds 
    LEFT JOIN customers c ON ds.customer_id = c.id 
    ORDER BY ds.created_at DESC
  `);
};

/**
 * Saves a new draft or updates an existing draft cart.
 */
export const saveDraft = async (cart, customerId = null, draftId = null) => {
  const db = getDB();
  const id = draftId || Crypto.randomUUID();
  const now = new Date().toISOString();
  const cartDataStr = JSON.stringify(cart);

  await db.runAsync(
    `INSERT INTO draft_sales (id, customer_id, cart_data, created_at)
     VALUES (?, ?, ?, ?)
     ON CONFLICT(id) DO UPDATE SET
       customer_id = excluded.customer_id,
       cart_data = excluded.cart_data,
       created_at = excluded.created_at`,
    [id, customerId || null, cartDataStr, now]
  );

  return { id, customer_id: customerId, cart_data: cart, created_at: now };
};

/**
 * Deletes a draft sale.
 */
export const deleteDraft = async (id) => {
  const db = getDB();
  await db.runAsync(`DELETE FROM draft_sales WHERE id = ?`, [id]);
};
