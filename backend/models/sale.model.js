const pool = require('../config/db');

const SaleModel = {
  /**
   * Creates a sale with line items in a single transaction.
   * Also decrements product stock and logs inventory changes.
   */
  async createSale({ businessId, userId, sessionId, customerId, items, discountAmount = 0, paymentType = 'cash' }) {
    const client = await pool.connect();

    try {
      await client.query('BEGIN');

      let subtotal = 0;
      let totalGst = 0;
      const resolvedItems = [];

      // 1. Resolve each item: fetch product, calculate line totals
      for (const item of items) {
        const { rows } = await client.query(
          'SELECT id, price, cost_price, gst_percent, stock, name FROM products WHERE id = $1 AND business_id = $2',
          [item.productId, businessId]
        );
        if (rows.length === 0) throw new Error(`Product ID ${item.productId} not found.`);

        const product = rows[0];
        if (product.stock < item.quantity) {
          throw new Error(`Insufficient stock for "${product.name}". Available: ${product.stock}`);
        }

        const activeUnitPrice = item.unitPrice !== undefined ? parseFloat(item.unitPrice) : parseFloat(product.price);
        const lineTotal = activeUnitPrice * item.quantity;
        const lineGst = lineTotal * (parseFloat(product.gst_percent) / 100);
        subtotal += lineTotal;
        totalGst += lineGst;

        resolvedItems.push({
          productId: product.id,
          quantity: item.quantity,
          unitPrice: activeUnitPrice,
          totalPrice: lineTotal,
        });
      }

      const total = subtotal + totalGst - discountAmount;
      const status = paymentType === 'Customer Account' ? 'CREDIT' : 'PAID';

      // 2. Insert sale record
      const { rows: saleRows } = await client.query(
        `INSERT INTO sales (business_id, user_id, session_id, customer_id, status, subtotal, discount_amount, gst_amount, total, payment_type)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10) RETURNING *`,
        [businessId, userId, sessionId, customerId || null, status, subtotal, discountAmount, totalGst, total, paymentType]
      );
      const sale = saleRows[0];
      
      // Update customer debt if credit
      if (status === 'CREDIT' && customerId) {
        await client.query(
          `UPDATE customers SET total_due = total_due + $1 WHERE id = $2 AND business_id = $3`,
          [total, customerId, businessId]
        );
      }

      // 3. Insert sale items + decrement stock + log inventory
      for (const item of resolvedItems) {
        await client.query(
          `INSERT INTO sale_items (sale_id, product_id, quantity, unit_price, total_price)
           VALUES ($1, $2, $3, $4, $5)`,
          [sale.id, item.productId, item.quantity, item.unitPrice, item.totalPrice]
        );

        await client.query(
          'UPDATE products SET stock = stock - $1, updated_at = NOW() WHERE id = $2',
          [item.quantity, item.productId]
        );

        await client.query(
          `INSERT INTO inventory_logs (product_id, business_id, change, reason)
           VALUES ($1, $2, $3, $4)`,
          [item.productId, businessId, -item.quantity, 'Sold via POS']
        );
      }

      await client.query('COMMIT');

      return { ...sale, items: resolvedItems };
    } catch (err) {
      await client.query('ROLLBACK');
      throw err;
    } finally {
      client.release();
    }
  },

  async findAll(businessId, { startDate, endDate, limit = 50, offset = 0 } = {}) {
    let query = 'SELECT * FROM sales WHERE business_id = $1';
    const params = [businessId];
    let paramIndex = 2;

    if (startDate) {
      query += ` AND created_at >= $${paramIndex}`;
      params.push(startDate);
      paramIndex++;
    }
    if (endDate) {
      query += ` AND created_at <= $${paramIndex}`;
      params.push(endDate);
      paramIndex++;
    }

    query += ` ORDER BY created_at DESC LIMIT $${paramIndex} OFFSET $${paramIndex + 1}`;
    params.push(limit, offset);

    const { rows } = await pool.query(query, params);
    return rows;
  },

  async findById(id, businessId) {
    const { rows: saleRows } = await pool.query(
      'SELECT * FROM sales WHERE id = $1 AND business_id = $2',
      [id, businessId]
    );
    if (saleRows.length === 0) return null;

    const { rows: itemRows } = await pool.query(
      `SELECT si.*, p.name AS product_name, p.barcode
       FROM sale_items si JOIN products p ON si.product_id = p.id
       WHERE si.sale_id = $1`,
      [id]
    );

    return { ...saleRows[0], items: itemRows };
  },
};

module.exports = SaleModel;
