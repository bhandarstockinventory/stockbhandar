const pool = require('../config/db');

const ProductModel = {
  /**
   * GET all products with pagination, filtering, and sorting.
   * @param {number} businessId
   * @param {object} options - { page, limit, sortBy, sortOrder, status, category, search, lowStock }
   */
  async findAll(businessId, options = {}) {
    const {
      page = 1,
      limit = 50,
      sortBy = 'name',
      sortOrder = 'ASC',
      status,
      category,
      search,
      lowStock,
    } = options;

    // Validate sort column
    const validSorts = ['name', 'price', 'stock', 'category', 'updated_at', 'sort_order', 'cost_price', 'created_at'];
    const safeSort = validSorts.includes(sortBy) ? sortBy : 'name';
    const safeOrder = sortOrder.toUpperCase() === 'DESC' ? 'DESC' : 'ASC';

    let paramIndex = 1;
    const conditions = [`business_id = $${paramIndex++}`];
    const values = [businessId];

    // Filter: not deleted
    conditions.push(`(is_deleted IS NULL OR is_deleted = false)`);

    // Filter: status
    if (status && status !== 'all') {
      conditions.push(`status = $${paramIndex++}`);
      values.push(status);
    }

    // Filter: category
    if (category) {
      conditions.push(`category = $${paramIndex++}`);
      values.push(category);
    }

    // Filter: search query
    if (search) {
      conditions.push(`(name ILIKE $${paramIndex} OR sku ILIKE $${paramIndex} OR barcode ILIKE $${paramIndex} OR category ILIKE $${paramIndex} OR hsn_code ILIKE $${paramIndex})`);
      values.push(`%${search}%`);
      paramIndex++;
    }

    // Filter: low stock
    if (lowStock) {
      conditions.push(`stock <= low_stock_threshold AND stock > 0 AND track_inventory = true`);
    }

    const whereClause = conditions.join(' AND ');
    const offset = (page - 1) * limit;

    // Get total count
    const countResult = await pool.query(
      `SELECT COUNT(*) as total FROM products WHERE ${whereClause}`,
      values
    );

    // Get paginated data
    values.push(limit, offset);
    const { rows } = await pool.query(
      `SELECT * FROM products WHERE ${whereClause} ORDER BY ${safeSort} ${safeOrder} LIMIT $${paramIndex++} OFFSET $${paramIndex}`,
      values
    );

    return {
      products: rows,
      total: parseInt(countResult.rows[0].total, 10),
      page,
      limit,
      totalPages: Math.ceil(parseInt(countResult.rows[0].total, 10) / limit),
    };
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
       WHERE business_id = $1 AND (is_deleted IS NULL OR is_deleted = false)
       AND (name ILIKE $2 OR sku ILIKE $2 OR barcode ILIKE $2 OR category ILIKE $2 OR hsn_code ILIKE $2)
       ORDER BY name LIMIT 20`,
      [businessId, `%${query}%`]
    );
    return rows;
  },

  async getCategories(businessId) {
    const { rows } = await pool.query(
      `SELECT DISTINCT category, COUNT(*) as count FROM products
       WHERE business_id = $1 AND category IS NOT NULL AND (is_deleted IS NULL OR is_deleted = false)
       GROUP BY category ORDER BY category`,
      [businessId]
    );
    return rows;
  },

  /**
   * Get product counts by status for tab badges.
   */
  async getStats(businessId) {
    const { rows } = await pool.query(
      `SELECT
        COUNT(*) as total,
        COUNT(*) FILTER (WHERE status = 'active' OR status IS NULL) as active,
        COUNT(*) FILTER (WHERE status = 'draft') as draft,
        COUNT(*) FILTER (WHERE status = 'archived') as archived,
        COUNT(*) FILTER (WHERE stock <= low_stock_threshold AND stock > 0 AND track_inventory = true) as low_stock,
        COUNT(*) FILTER (WHERE stock <= 0 AND track_inventory = true) as out_of_stock
       FROM products WHERE business_id = $1 AND (is_deleted IS NULL OR is_deleted = false)`,
      [businessId]
    );
    return rows[0];
  },

  async create({ businessId, name, sku, barcode, price, costPrice, gstPercent, stock, lowStockThreshold, category, productType, weight, volume, description, internalNotes, reference, tags, trackInventory, status, hsnCode, unit, allowFractions, imageUrl, sortOrder }) {
    const { rows } = await pool.query(
      `INSERT INTO products (business_id, name, sku, barcode, price, cost_price, gst_percent, stock, low_stock_threshold, category, product_type, weight, volume, description, internal_notes, reference, tags, track_inventory, status, hsn_code, unit, allow_fractions, image_url, sort_order)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19, $20, $21, $22, $23, $24)
       RETURNING *`,
      [businessId, name, sku || null, barcode || null, price, costPrice || 0, gstPercent || 0, stock || 0, lowStockThreshold || 10, category || 'General', productType || 'goods', weight || 0, volume || 0, description || null, internalNotes || null, reference || null, tags || null, trackInventory !== false, status || 'active', hsnCode || null, unit || 'pcs', allowFractions || false, imageUrl || null, sortOrder || 0]
    );
    return rows[0];
  },

  async update(id, businessId, fields) {
    const allowed = ['name', 'sku', 'barcode', 'price', 'cost_price', 'gst_percent', 'stock', 'low_stock_threshold', 'category', 'product_type', 'weight', 'volume', 'description', 'internal_notes', 'reference', 'tags', 'track_inventory', 'status', 'hsn_code', 'unit', 'allow_fractions', 'image_url', 'sort_order'];
    const setClauses = [];
    const values = [];
    let paramIndex = 1;

    for (const key of allowed) {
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

  /**
   * Bulk update status for multiple products.
   */
  async bulkUpdateStatus(ids, businessId, status) {
    if (!ids || ids.length === 0) return 0;
    const placeholders = ids.map((_, i) => `$${i + 3}`).join(',');
    const { rowCount } = await pool.query(
      `UPDATE products SET status = $1, updated_at = NOW() WHERE business_id = $2 AND id IN (${placeholders})`,
      [status, businessId, ...ids]
    );
    return rowCount;
  },

  /**
   * Bulk soft-delete multiple products.
   */
  async bulkDelete(ids, businessId) {
    if (!ids || ids.length === 0) return 0;
    const placeholders = ids.map((_, i) => `$${i + 2}`).join(',');
    const { rowCount } = await pool.query(
      `UPDATE products SET is_deleted = true, updated_at = NOW() WHERE business_id = $1 AND id IN (${placeholders})`,
      [businessId, ...ids]
    );
    return rowCount;
  },

  async delete(id, businessId) {
    const { rowCount } = await pool.query(
      'UPDATE products SET is_deleted = true, updated_at = NOW() WHERE id = $1 AND business_id = $2',
      [id, businessId]
    );
    return rowCount > 0;
  },
};

module.exports = ProductModel;
