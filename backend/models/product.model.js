const pool = require('../config/db');

const ProductModel = {
  async findAll(businessId) {
    const { rows } = await pool.query(
      'SELECT * FROM products WHERE business_id = $1 ORDER BY name',
      [businessId]
    );
    return rows;
  },

  async findById(id, businessId) {
    const { rows } = await pool.query(
      'SELECT * FROM products WHERE id = $1 AND business_id = $2',
      [id, businessId]
    );
    return rows[0] || null;
  },

  async findByBarcode(barcode, businessId) {
    const { rows } = await pool.query(
      'SELECT * FROM products WHERE barcode = $1 AND business_id = $2',
      [barcode, businessId]
    );
    return rows[0] || null;
  },

  async search(query, businessId) {
    const { rows } = await pool.query(
      `SELECT * FROM products
       WHERE business_id = $1 AND (name ILIKE $2 OR sku ILIKE $2 OR barcode ILIKE $2)
       ORDER BY name LIMIT 20`,
      [businessId, `%${query}%`]
    );
    return rows;
  },

  async create({ businessId, name, sku, barcode, price, costPrice, gstPercent, stock, lowStockThreshold }) {
    const { rows } = await pool.query(
      `INSERT INTO products (business_id, name, sku, barcode, price, cost_price, gst_percent, stock, low_stock_threshold)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
       RETURNING *`,
      [businessId, name, sku || null, barcode || null, price, costPrice || 0, gstPercent || 0, stock || 0, lowStockThreshold || 10]
    );
    return rows[0];
  },

  async update(id, businessId, fields) {
    const allowed = ['name', 'sku', 'barcode', 'price', 'cost_price', 'gst_percent', 'stock', 'low_stock_threshold'];
    const setClauses = [];
    const values = [];
    let paramIndex = 1;

    for (const key of allowed) {
      // Convert camelCase keys from request to snake_case DB columns
      const camelKey = key.replace(/_([a-z])/g, (_, c) => c.toUpperCase());
      if (fields[key] !== undefined || fields[camelKey] !== undefined) {
        setClauses.push(`${key} = $${paramIndex}`);
        values.push(fields[key] !== undefined ? fields[key] : fields[camelKey]);
        paramIndex++;
      }
    }

    if (setClauses.length === 0) return this.findById(id, businessId);

    setClauses.push(`updated_at = NOW()`);
    values.push(id, businessId);

    const { rows } = await pool.query(
      `UPDATE products SET ${setClauses.join(', ')} WHERE id = $${paramIndex} AND business_id = $${paramIndex + 1} RETURNING *`,
      values
    );
    return rows[0] || null;
  },

  async delete(id, businessId) {
    const { rowCount } = await pool.query(
      'DELETE FROM products WHERE id = $1 AND business_id = $2',
      [id, businessId]
    );
    return rowCount > 0;
  },
};

module.exports = ProductModel;
