const pool = require('../config/db');

const CustomerModel = {
  async create({ businessId, name, phone, email }) {
    const { rows } = await pool.query(
      `INSERT INTO customers (business_id, name, phone, email)
       VALUES ($1, $2, $3, $4) RETURNING *`,
      [businessId, name, phone || null, email || null]
    );
    return rows[0];
  },

  async getAll(businessId) {
    const { rows } = await pool.query(
      `SELECT * FROM customers WHERE business_id = $1 ORDER BY total_due DESC, name ASC`,
      [businessId]
    );
    return rows;
  },

  async recordPayment({ businessId, customerId, amount }) {
    const { rows } = await pool.query(
      `UPDATE customers SET total_due = total_due - $1
       WHERE id = $2 AND business_id = $3 RETURNING *`,
      [amount, customerId, businessId]
    );
    return rows[0];
  },

  async getOrders(businessId, customerId) {
    const { rows: sales } = await pool.query(
      `SELECT s.id, s.total, s.payment_type, s.status, s.created_at,
              json_agg(json_build_object(
                'product_name', COALESCE(p.name, 'Deleted Product'),
                'quantity', si.quantity,
                'price', si.unit_price
              )) AS items
       FROM sales s
       LEFT JOIN sale_items si ON si.sale_id = s.id
       LEFT JOIN products p ON p.id = si.product_id
       WHERE s.business_id = $1 AND s.customer_id = $2
       GROUP BY s.id
       ORDER BY s.created_at DESC
       LIMIT 50`,
      [businessId, customerId]
    );
    return sales;
  }
};

module.exports = CustomerModel;
