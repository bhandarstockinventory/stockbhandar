import { getDB } from './database';
import * as Crypto from 'expo-crypto';

export const getSales = async () => {
    const db = getDB();
    return await db.getAllAsync(`SELECT * FROM sales ORDER BY created_at DESC`);
};

export const getSaleById = async (id) => {
    const db = getDB();
    
    const saleResult = await db.getAllAsync(
        `SELECT s.*, c.name as customer_name, c.phone as customer_phone
         FROM sales s
         LEFT JOIN customers c ON s.customer_id = c.id
         WHERE s.id = ?`,
        [id]
    );
    
    if (saleResult.length === 0) return null;
    const sale = saleResult[0];
    
    const itemsResult = await db.getAllAsync(
        `SELECT si.*, p.name as product_name, p.image_uri 
         FROM sale_items si
         JOIN products p ON si.product_id = p.id
         WHERE si.sale_id = ?`,
        [id]
    );
    
    sale.items = itemsResult;
    return sale;
};

export const createSale = async (saleData) => {
    const db = getDB();
    const id = Crypto.randomUUID();
    const now = new Date().toISOString();
    
    // SQLite with Expo on Web doesn't easily support transactions with runAsync yet (depending on version), 
    // so we'll await each. Production would use withTransactionAsync.
    
    await db.runAsync(
        `INSERT INTO sales (id, session_id, total, payment_type, customer_id, created_at, sync_status)
        VALUES (?, ?, ?, ?, ?, ?, 'pending')`,
        [id, saleData.session_id || null, saleData.total, saleData.payment_type || 'cash', saleData.customer_id || null, now]
    );

    for (const item of saleData.items) {
        await db.runAsync(
            `INSERT INTO sale_items (sale_id, product_id, quantity, price)
            VALUES (?, ?, ?, ?)`,
            [id, item.productId, item.quantity, item.price]
        );

        await db.runAsync(
            `UPDATE products SET stock = stock - ?, updated_at = ?, sync_status = 'pending' WHERE id = ?`,
            [item.quantity, now, item.productId]
        );
    }

    return { id, session_id: saleData.session_id || null, total: saleData.total, payment_type: saleData.payment_type, customer_id: saleData.customer_id || null, created_at: now, items: saleData.items };
};

export const markSaleSynced = async (localId, remoteId) => {
    const db = getDB();
    await db.runAsync(
        `UPDATE sales SET remote_id = ?, sync_status = 'synced' WHERE id = ?`,
        [remoteId, localId]
    );
};
