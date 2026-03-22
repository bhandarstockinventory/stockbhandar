const pool = require('../config/db');

const InventoryModel = {
  /**
   * Adjust stock and log the change in a transaction.
   */
  async adjustStock({ productId, businessId, change, reason }) {
    const client = await pool.connect();
    try {
      await client.query('BEGIN');

      // Verify product exists and belongs to this business
      const { rows } = await client.query(
        'SELECT id, stock, name FROM products WHERE id = $1 AND business_id = $2',
        [productId, businessId]
      );
      if (rows.length === 0) throw new Error('Product not found.');

      const product = rows[0];
      const newStock = product.stock + change;
      if (newStock < 0) {
        throw new Error(`Cannot reduce stock below 0. Current: ${product.stock}, change: ${change}`);
      }

      await client.query(
        'UPDATE products SET stock = $1, updated_at = NOW() WHERE id = $2',
        [newStock, productId]
      );

      const { rows: logRows } = await client.query(
        `INSERT INTO inventory_logs (product_id, business_id, change, reason)
         VALUES ($1, $2, $3, $4) RETURNING *`,
        [productId, businessId, change, reason || 'Manual adjustment']
      );

      await client.query('COMMIT');

      return { ...logRows[0], newStock, productName: product.name };
    } catch (err) {
      await client.query('ROLLBACK');
      throw err;
    } finally {
      client.release();
    }
  },

  async getLogs(productId, businessId, { limit = 50, offset = 0 } = {}) {
    const { rows } = await pool.query(
      `SELECT il.*, p.name AS product_name
       FROM inventory_logs il JOIN products p ON il.product_id = p.id
       WHERE il.product_id = $1 AND il.business_id = $2
       ORDER BY il.created_at DESC LIMIT $3 OFFSET $4`,
      [productId, businessId, limit, offset]
    );
    return rows;
  },

  async getAllLogs(businessId, { limit = 50, offset = 0 } = {}) {
    const { rows } = await pool.query(
      `SELECT il.*, p.name AS product_name
       FROM inventory_logs il JOIN products p ON il.product_id = p.id
       WHERE il.business_id = $1
       ORDER BY il.created_at DESC LIMIT $2 OFFSET $3`,
      [businessId, limit, offset]
    );
    return rows;
  },
};

module.exports = InventoryModel;
