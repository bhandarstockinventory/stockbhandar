import { DbPool } from '../types';

export class PgProductRepository {
  constructor(private pool: DbPool) {}

  async findAll(businessId: number, options: {
    page?: number; limit?: number; sortBy?: string; sortOrder?: string;
    status?: string; category?: string; search?: string; lowStock?: boolean;
  } = {}) {
    const {
      page = 1, limit = 50, sortBy = 'name', sortOrder = 'ASC',
      status, category, search, lowStock,
    } = options;

    const validSorts = ['name', 'price', 'stock', 'category', 'updated_at', 'sort_order', 'cost_price', 'created_at'];
    const safeSort = validSorts.includes(sortBy) ? sortBy : 'name';
    const safeOrder = sortOrder.toUpperCase() === 'DESC' ? 'DESC' : 'ASC';

    let paramIndex = 1;
    const conditions: string[] = [`business_id = $${paramIndex++}`];
    const values: any[] = [businessId];

    conditions.push(`(is_deleted IS NULL OR is_deleted = false)`);

    if (status && status !== 'all') {
      conditions.push(`status = $${paramIndex++}`);
      values.push(status);
    }
    if (category) {
      conditions.push(`category = $${paramIndex++}`);
      values.push(category);
    }
    if (search) {
      conditions.push(`(name ILIKE $${paramIndex} OR sku ILIKE $${paramIndex} OR barcode ILIKE $${paramIndex} OR category ILIKE $${paramIndex} OR hsn_code ILIKE $${paramIndex})`);
      values.push(`%${search}%`);
      paramIndex++;
    }
    if (lowStock) {
      conditions.push(`stock <= low_stock_threshold AND stock > 0 AND track_inventory = true`);
    }

    const whereClause = conditions.join(' AND ');
    const offset = (page - 1) * limit;

    const countResult = await this.pool.query(
      `SELECT COUNT(*) as total FROM products WHERE ${whereClause}`, values
    );

    values.push(limit, offset);
    const { rows } = await this.pool.query(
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
  }

  async findById(id: number, businessId: number) {
    const { rows } = await this.pool.query(
      'SELECT * FROM products WHERE id = $1 AND business_id = $2', [id, businessId]
    );
    return rows[0] || null;
  }

  async findByBarcode(barcode: string, businessId: number) {
    const { rows } = await this.pool.query(
      'SELECT * FROM products WHERE barcode = $1 AND business_id = $2', [barcode, businessId]
    );
    return rows[0] || null;
  }

  async search(query: string, businessId: number) {
    const { rows } = await this.pool.query(
      `SELECT * FROM products
       WHERE business_id = $1 AND (is_deleted IS NULL OR is_deleted = false)
       AND (name ILIKE $2 OR sku ILIKE $2 OR barcode ILIKE $2 OR category ILIKE $2 OR hsn_code ILIKE $2)
       ORDER BY name LIMIT 20`,
      [businessId, `%${query}%`]
    );
    return rows;
  }

  async getCategories(businessId: number) {
    const { rows } = await this.pool.query(
      `SELECT DISTINCT category, COUNT(*) as count FROM products
       WHERE business_id = $1 AND category IS NOT NULL AND (is_deleted IS NULL OR is_deleted = false)
       GROUP BY category ORDER BY category`,
      [businessId]
    );
    return rows;
  }

  async getStats(businessId: number) {
    const { rows } = await this.pool.query(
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
  }

  async create(data: {
    businessId: number; name: string; sku?: string | null; barcode?: string | null; price: number;
    costPrice?: number; gstPercent?: number; stock?: number; lowStockThreshold?: number;
    category?: string; productType?: string; weight?: number; volume?: number;
    description?: string | null; internalNotes?: string | null; reference?: string | null;
    tags?: string | null; trackInventory?: boolean; status?: string; hsnCode?: string | null;
    unit?: string; allowFractions?: boolean; imageUrl?: string | null; sortOrder?: number;
  }) {
    const { rows } = await this.pool.query(
      `INSERT INTO products (business_id, name, sku, barcode, price, cost_price, gst_percent, stock, low_stock_threshold, category, product_type, weight, volume, description, internal_notes, reference, tags, track_inventory, status, hsn_code, unit, allow_fractions, image_url, sort_order)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19, $20, $21, $22, $23, $24)
       RETURNING *`,
      [data.businessId, data.name, data.sku || null, data.barcode || null, data.price,
       data.costPrice || 0, data.gstPercent || 0, data.stock || 0, data.lowStockThreshold || 10,
       data.category || 'General', data.productType || 'goods', data.weight || 0, data.volume || 0,
       data.description || null, data.internalNotes || null, data.reference || null,
       data.tags || null, data.trackInventory !== false, data.status || 'active',
       data.hsnCode || null, data.unit || 'pcs', data.allowFractions || false,
       data.imageUrl || null, data.sortOrder || 0]
    );
    return rows[0];
  }

  async update(id: number, businessId: number, fields: Record<string, any>) {
    const allowed = ['name', 'sku', 'barcode', 'price', 'cost_price', 'gst_percent', 'stock', 'low_stock_threshold', 'category', 'product_type', 'weight', 'volume', 'description', 'internal_notes', 'reference', 'tags', 'track_inventory', 'status', 'hsn_code', 'unit', 'allow_fractions', 'image_url', 'sort_order'];
    const setClauses: string[] = [];
    const values: any[] = [];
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

    const { rows } = await this.pool.query(
      `UPDATE products SET ${setClauses.join(', ')} WHERE id = $${paramIndex} AND business_id = $${paramIndex + 1} RETURNING *`,
      values
    );
    return rows[0] || null;
  }

  async bulkUpdateStatus(ids: number[], businessId: number, status: string) {
    if (!ids || ids.length === 0) return 0;
    const placeholders = ids.map((_, i) => `$${i + 3}`).join(',');
    const { rowCount } = await this.pool.query(
      `UPDATE products SET status = $1, updated_at = NOW() WHERE business_id = $2 AND id IN (${placeholders})`,
      [status, businessId, ...ids]
    );
    return rowCount;
  }

  async bulkDelete(ids: number[], businessId: number) {
    if (!ids || ids.length === 0) return 0;
    const placeholders = ids.map((_, i) => `$${i + 2}`).join(',');
    const { rowCount } = await this.pool.query(
      `UPDATE products SET is_deleted = true, updated_at = NOW() WHERE business_id = $1 AND id IN (${placeholders})`,
      [businessId, ...ids]
    );
    return rowCount;
  }

  async delete(id: number, businessId: number) {
    const { rowCount } = await this.pool.query(
      'UPDATE products SET is_deleted = true, updated_at = NOW() WHERE id = $1 AND business_id = $2',
      [id, businessId]
    );
    return rowCount > 0;
  }
}
