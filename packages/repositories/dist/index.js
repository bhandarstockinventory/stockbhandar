"use strict";
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// src/index.ts
var index_exports = {};
__export(index_exports, {
  PgCustomerRepository: () => PgCustomerRepository,
  PgDashboardRepository: () => PgDashboardRepository,
  PgInventoryRepository: () => PgInventoryRepository,
  PgProductRepository: () => PgProductRepository,
  PgSaleRepository: () => PgSaleRepository,
  PgSessionRepository: () => PgSessionRepository,
  PgSyncRepository: () => PgSyncRepository
});
module.exports = __toCommonJS(index_exports);

// src/postgres/PgProductRepository.ts
var PgProductRepository = class {
  constructor(pool) {
    this.pool = pool;
  }
  async findAll(businessId, options = {}) {
    const {
      page = 1,
      limit = 50,
      sortBy = "name",
      sortOrder = "ASC",
      status,
      category,
      search,
      lowStock
    } = options;
    const validSorts = ["name", "price", "stock", "category", "updated_at", "sort_order", "cost_price", "created_at"];
    const safeSort = validSorts.includes(sortBy) ? sortBy : "name";
    const safeOrder = sortOrder.toUpperCase() === "DESC" ? "DESC" : "ASC";
    let paramIndex = 1;
    const conditions = [`business_id = $${paramIndex++}`];
    const values = [businessId];
    conditions.push(`(is_deleted IS NULL OR is_deleted = false)`);
    if (status && status !== "all") {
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
    const whereClause = conditions.join(" AND ");
    const offset = (page - 1) * limit;
    const countResult = await this.pool.query(
      `SELECT COUNT(*) as total FROM products WHERE ${whereClause}`,
      values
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
      totalPages: Math.ceil(parseInt(countResult.rows[0].total, 10) / limit)
    };
  }
  async findById(id, businessId) {
    const { rows } = await this.pool.query(
      "SELECT * FROM products WHERE id = $1 AND business_id = $2",
      [id, businessId]
    );
    return rows[0] || null;
  }
  async findByBarcode(barcode, businessId) {
    const { rows } = await this.pool.query(
      "SELECT * FROM products WHERE barcode = $1 AND business_id = $2",
      [barcode, businessId]
    );
    return rows[0] || null;
  }
  async search(query, businessId) {
    const { rows } = await this.pool.query(
      `SELECT * FROM products
       WHERE business_id = $1 AND (is_deleted IS NULL OR is_deleted = false)
       AND (name ILIKE $2 OR sku ILIKE $2 OR barcode ILIKE $2 OR category ILIKE $2 OR hsn_code ILIKE $2)
       ORDER BY name LIMIT 20`,
      [businessId, `%${query}%`]
    );
    return rows;
  }
  async getCategories(businessId) {
    const { rows } = await this.pool.query(
      `SELECT DISTINCT category, COUNT(*) as count FROM products
       WHERE business_id = $1 AND category IS NOT NULL AND (is_deleted IS NULL OR is_deleted = false)
       GROUP BY category ORDER BY category`,
      [businessId]
    );
    return rows;
  }
  async getStats(businessId) {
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
  async create(data) {
    const { rows } = await this.pool.query(
      `INSERT INTO products (business_id, name, sku, barcode, price, cost_price, gst_percent, stock, low_stock_threshold, category, product_type, weight, volume, description, internal_notes, reference, tags, track_inventory, status, hsn_code, unit, allow_fractions, image_url, sort_order)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19, $20, $21, $22, $23, $24)
       RETURNING *`,
      [
        data.businessId,
        data.name,
        data.sku || null,
        data.barcode || null,
        data.price,
        data.costPrice || 0,
        data.gstPercent || 0,
        data.stock || 0,
        data.lowStockThreshold || 10,
        data.category || "General",
        data.productType || "goods",
        data.weight || 0,
        data.volume || 0,
        data.description || null,
        data.internalNotes || null,
        data.reference || null,
        data.tags || null,
        data.trackInventory !== false,
        data.status || "active",
        data.hsnCode || null,
        data.unit || "pcs",
        data.allowFractions || false,
        data.imageUrl || null,
        data.sortOrder || 0
      ]
    );
    return rows[0];
  }
  async update(id, businessId, fields) {
    const allowed = ["name", "sku", "barcode", "price", "cost_price", "gst_percent", "stock", "low_stock_threshold", "category", "product_type", "weight", "volume", "description", "internal_notes", "reference", "tags", "track_inventory", "status", "hsn_code", "unit", "allow_fractions", "image_url", "sort_order"];
    const setClauses = [];
    const values = [];
    let paramIndex = 1;
    for (const key of allowed) {
      const camelKey = key.replace(/_([a-z])/g, (_, c) => c.toUpperCase());
      if (fields[key] !== void 0 || fields[camelKey] !== void 0) {
        setClauses.push(`${key} = $${paramIndex}`);
        values.push(fields[key] !== void 0 ? fields[key] : fields[camelKey]);
        paramIndex++;
      }
    }
    if (setClauses.length === 0) return this.findById(id, businessId);
    setClauses.push(`updated_at = NOW()`);
    values.push(id, businessId);
    const { rows } = await this.pool.query(
      `UPDATE products SET ${setClauses.join(", ")} WHERE id = $${paramIndex} AND business_id = $${paramIndex + 1} RETURNING *`,
      values
    );
    return rows[0] || null;
  }
  async bulkUpdateStatus(ids, businessId, status) {
    if (!ids || ids.length === 0) return 0;
    const placeholders = ids.map((_, i) => `$${i + 3}`).join(",");
    const { rowCount } = await this.pool.query(
      `UPDATE products SET status = $1, updated_at = NOW() WHERE business_id = $2 AND id IN (${placeholders})`,
      [status, businessId, ...ids]
    );
    return rowCount;
  }
  async bulkDelete(ids, businessId) {
    if (!ids || ids.length === 0) return 0;
    const placeholders = ids.map((_, i) => `$${i + 2}`).join(",");
    const { rowCount } = await this.pool.query(
      `UPDATE products SET is_deleted = true, updated_at = NOW() WHERE business_id = $1 AND id IN (${placeholders})`,
      [businessId, ...ids]
    );
    return rowCount;
  }
  async delete(id, businessId) {
    const { rowCount } = await this.pool.query(
      "UPDATE products SET is_deleted = true, updated_at = NOW() WHERE id = $1 AND business_id = $2",
      [id, businessId]
    );
    return rowCount > 0;
  }
};

// src/postgres/PgSaleRepository.ts
var PgSaleRepository = class {
  constructor(pool) {
    this.pool = pool;
  }
  async createSale(data) {
    const client = await this.pool.connect();
    try {
      await client.query("BEGIN");
      let subtotal = 0;
      let totalGst = 0;
      const resolvedItems = [];
      for (const item of data.items) {
        const { rows } = await client.query(
          "SELECT id, price, cost_price, gst_percent, stock, name FROM products WHERE id = $1 AND business_id = $2",
          [item.productId, data.businessId]
        );
        if (rows.length === 0) throw new Error(`Product ID ${item.productId} not found.`);
        const product = rows[0];
        if (product.stock < item.quantity) {
          throw new Error(`Insufficient stock for "${product.name}". Available: ${product.stock}`);
        }
        const activeUnitPrice = item.unitPrice !== void 0 ? parseFloat(String(item.unitPrice)) : parseFloat(product.price);
        const lineTotal = activeUnitPrice * item.quantity;
        const lineGst = lineTotal * (parseFloat(product.gst_percent) / 100);
        subtotal += lineTotal;
        totalGst += lineGst;
        resolvedItems.push({
          productId: product.id,
          quantity: item.quantity,
          unitPrice: activeUnitPrice,
          totalPrice: lineTotal
        });
      }
      const discountAmount = data.discountAmount || 0;
      const paymentType = data.paymentType || "cash";
      const total = subtotal + totalGst - discountAmount;
      const status = paymentType === "Customer Account" ? "CREDIT" : "PAID";
      const { rows: saleRows } = await client.query(
        `INSERT INTO sales (business_id, user_id, session_id, customer_id, status, subtotal, discount_amount, gst_amount, total, payment_type)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10) RETURNING *`,
        [data.businessId, data.userId, data.sessionId, data.customerId || null, status, subtotal, discountAmount, totalGst, total, paymentType]
      );
      const sale = saleRows[0];
      for (const item of resolvedItems) {
        await client.query(
          `INSERT INTO sale_items (sale_id, product_id, quantity, unit_price, total_price)
           VALUES ($1, $2, $3, $4, $5)`,
          [sale.id, item.productId, item.quantity, item.unitPrice, item.totalPrice]
        );
      }
      await client.query("COMMIT");
      return { ...sale, items: resolvedItems };
    } catch (err) {
      await client.query("ROLLBACK");
      throw err;
    } finally {
      client.release();
    }
  }
  async findAll(businessId, options = {}) {
    let query = "SELECT * FROM sales WHERE business_id = $1";
    const params = [businessId];
    let paramIndex = 2;
    if (options.startDate) {
      query += ` AND created_at >= $${paramIndex}`;
      params.push(options.startDate);
      paramIndex++;
    }
    if (options.endDate) {
      query += ` AND created_at <= $${paramIndex}`;
      params.push(options.endDate);
      paramIndex++;
    }
    query += ` ORDER BY created_at DESC LIMIT $${paramIndex} OFFSET $${paramIndex + 1}`;
    params.push(options.limit || 50, options.offset || 0);
    const { rows } = await this.pool.query(query, params);
    return rows;
  }
  async findById(id, businessId) {
    const { rows: saleRows } = await this.pool.query(
      "SELECT * FROM sales WHERE id = $1 AND business_id = $2",
      [id, businessId]
    );
    if (saleRows.length === 0) return null;
    const { rows: itemRows } = await this.pool.query(
      `SELECT si.*, p.name AS product_name, p.barcode
       FROM sale_items si JOIN products p ON si.product_id = p.id
       WHERE si.sale_id = $1`,
      [id]
    );
    return { ...saleRows[0], items: itemRows };
  }
};

// src/postgres/PgInventoryRepository.ts
var PgInventoryRepository = class {
  constructor(pool) {
    this.pool = pool;
  }
  async getLocations(businessId) {
    const { rows } = await this.pool.query(
      "SELECT * FROM locations WHERE business_id = $1 ORDER BY id ASC",
      [businessId]
    );
    return rows;
  }
  async createMove(data) {
    const client = await this.pool.connect();
    try {
      await client.query("BEGIN");
      const { rows: productRows } = await client.query(
        "SELECT id, stock, name FROM products WHERE id = $1 AND business_id = $2",
        [data.productId, data.businessId]
      );
      if (productRows.length === 0) throw new Error("Product not found.");
      const product = productRows[0];
      const { rows: locRows } = await client.query(
        "SELECT id, type FROM locations WHERE id IN ($1, $2) AND business_id = $3",
        [data.sourceLocationId, data.destLocationId, data.businessId]
      );
      if (locRows.length !== 2) throw new Error("Invalid Source or Destination Location.");
      const sourceLoc = locRows.find((l) => l.id === Number(data.sourceLocationId));
      const destLoc = locRows.find((l) => l.id === Number(data.destLocationId));
      let stockChange = 0;
      if (sourceLoc.type === "INTERNAL" && destLoc.type !== "INTERNAL") {
        stockChange = -data.qty;
      } else if (destLoc.type === "INTERNAL" && sourceLoc.type !== "INTERNAL") {
        stockChange = data.qty;
      }
      if (stockChange !== 0) {
        const newStock = product.stock + stockChange;
        if (newStock < 0) {
          throw new Error(`Insufficient stock for move. Available: ${product.stock}`);
        }
        await client.query(
          "UPDATE products SET stock = $1, updated_at = NOW() WHERE id = $2",
          [newStock, data.productId]
        );
      }
      const { rows: moveRows } = await client.query(
        `INSERT INTO stock_moves (business_id, product_id, qty, source_location_id, dest_location_id, reference, user_id)
         VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING *`,
        [data.businessId, data.productId, data.qty, data.sourceLocationId, data.destLocationId, data.reference || "Manual Move", data.userId]
      );
      await client.query("COMMIT");
      return moveRows[0];
    } catch (err) {
      await client.query("ROLLBACK");
      throw err;
    } finally {
      client.release();
    }
  }
  async getMoves(businessId, productId, options = {}) {
    const limit = options.limit || 50;
    const offset = options.offset || 0;
    let query = `
      SELECT sm.*, p.name AS product_name, src.name AS source_name, dst.name AS dest_name
      FROM stock_moves sm
      JOIN products p ON sm.product_id = p.id
      JOIN locations src ON sm.source_location_id = src.id
      JOIN locations dst ON sm.dest_location_id = dst.id
      WHERE sm.business_id = $1
    `;
    const params = [businessId];
    if (productId) {
      query += ` AND sm.product_id = $2 ORDER BY sm.created_at DESC LIMIT $3 OFFSET $4`;
      params.push(productId, limit, offset);
    } else {
      query += ` ORDER BY sm.created_at DESC LIMIT $2 OFFSET $3`;
      params.push(limit, offset);
    }
    const { rows } = await this.pool.query(query, params);
    return rows;
  }
  async adjustStock(businessId, userId, data) {
    const { rows: locRows } = await this.pool.query(
      "SELECT id, type FROM locations WHERE business_id = $1",
      [businessId]
    );
    const internal = locRows.find((l) => l.type === "INTERNAL");
    const loss = locRows.find((l) => l.type === "LOSS");
    const supplier = locRows.find((l) => l.type === "SUPPLIER");
    const qty = Math.abs(data.change);
    let sourceLocationId, destLocationId;
    if (data.change > 0) {
      sourceLocationId = supplier.id;
      destLocationId = internal.id;
    } else {
      sourceLocationId = internal.id;
      destLocationId = loss.id;
    }
    return await this.createMove({
      businessId,
      userId,
      productId: data.productId,
      qty,
      sourceLocationId,
      destLocationId,
      reference: data.reason
    });
  }
  /**
   * Direct stock adjustment — used by event handlers.
   * Updates product stock and inserts an inventory_log entry.
   * Does NOT create a full stock_move (no location routing).
   */
  async adjustStockDirect(businessId, productId, change, reason) {
    const client = await this.pool.connect();
    try {
      await client.query("BEGIN");
      await client.query(
        "UPDATE products SET stock = stock + $1, updated_at = NOW() WHERE id = $2 AND business_id = $3",
        [change, productId, businessId]
      );
      await client.query(
        "INSERT INTO inventory_logs (product_id, business_id, change, reason) VALUES ($1, $2, $3, $4)",
        [productId, businessId, change, reason]
      );
      await client.query("COMMIT");
    } catch (err) {
      await client.query("ROLLBACK");
      throw err;
    } finally {
      client.release();
    }
  }
};

// src/postgres/PgCustomerRepository.ts
var PgCustomerRepository = class {
  constructor(pool) {
    this.pool = pool;
  }
  async create(data) {
    const { rows } = await this.pool.query(
      `INSERT INTO customers (business_id, name, phone, email)
       VALUES ($1, $2, $3, $4) RETURNING *`,
      [data.businessId, data.name, data.phone || null, data.email || null]
    );
    return rows[0];
  }
  async getAll(businessId) {
    const { rows } = await this.pool.query(
      `SELECT * FROM customers WHERE business_id = $1 ORDER BY total_due DESC, name ASC`,
      [businessId]
    );
    return rows;
  }
  async recordPayment(data) {
    const { rows } = await this.pool.query(
      `UPDATE customers SET total_due = total_due - $1
       WHERE id = $2 AND business_id = $3 RETURNING *`,
      [data.amount, data.customerId, data.businessId]
    );
    return rows[0];
  }
  async getOrders(businessId, customerId) {
    const { rows } = await this.pool.query(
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
    return rows;
  }
  /**
   * Update customer total_due — used by CRMOnSaleCompleted handler.
   */
  async updateDue(customerId, businessId, amount) {
    await this.pool.query(
      `UPDATE customers SET total_due = total_due + $1 WHERE id = $2 AND business_id = $3`,
      [amount, customerId, businessId]
    );
  }
};

// src/postgres/PgSessionRepository.ts
var PgSessionRepository = class {
  constructor(pool) {
    this.pool = pool;
  }
  async create(data) {
    const { rows } = await this.pool.query(
      `INSERT INTO pos_sessions (business_id, user_id, status, opening_cash, opened_at)
       VALUES ($1, $2, 'OPEN', $3, NOW())
       RETURNING *`,
      [data.businessId, data.userId, data.openingCash || 0]
    );
    return rows[0];
  }
  async getActiveSession(businessId, userId) {
    const { rows } = await this.pool.query(
      `SELECT * FROM pos_sessions
       WHERE business_id = $1 AND user_id = $2 AND status = 'OPEN'
       ORDER BY opened_at DESC
       LIMIT 1`,
      [businessId, userId]
    );
    return rows[0] || null;
  }
  async getSessionSummary(sessionId) {
    const { rows: sessionRows } = await this.pool.query(
      "SELECT * FROM pos_sessions WHERE id = $1",
      [sessionId]
    );
    if (sessionRows.length === 0) return null;
    const session = sessionRows[0];
    const { rows: salesAgg } = await this.pool.query(
      `SELECT
          COUNT(*) as total_orders,
          COALESCE(SUM(total), 0) as grand_total,
          COALESCE(SUM(CASE WHEN payment_type = 'cash' THEN total ELSE 0 END), 0) as cash_total,
          COALESCE(SUM(CASE WHEN payment_type = 'card' THEN total ELSE 0 END), 0) as card_total,
          COALESCE(SUM(CASE WHEN payment_type = 'Customer Account' THEN total ELSE 0 END), 0) as credit_total,
          COALESCE(SUM(discount_amount), 0) as total_discounts,
          COALESCE(SUM(gst_amount), 0) as total_tax
        FROM sales WHERE session_id = $1`,
      [sessionId]
    );
    const { rows: cashIO } = await this.pool.query(
      `SELECT
          COALESCE(SUM(CASE WHEN type = 'IN' THEN amount ELSE 0 END), 0) as cash_in,
          COALESCE(SUM(CASE WHEN type = 'OUT' THEN amount ELSE 0 END), 0) as cash_out
        FROM cash_in_out WHERE session_id = $1`,
      [sessionId]
    );
    const agg = salesAgg[0];
    const io = cashIO[0];
    const openingCash = parseFloat(session.opening_cash) || 0;
    const cashSales = parseFloat(agg.cash_total);
    const cashIn = parseFloat(io.cash_in);
    const cashOut = parseFloat(io.cash_out);
    const expectedCash = openingCash + cashSales + cashIn - cashOut;
    return {
      session,
      totalOrders: parseInt(agg.total_orders),
      grandTotal: parseFloat(agg.grand_total),
      cashTotal: cashSales,
      cardTotal: parseFloat(agg.card_total),
      creditTotal: parseFloat(agg.credit_total),
      totalDiscounts: parseFloat(agg.total_discounts),
      totalTax: parseFloat(agg.total_tax),
      cashIn,
      cashOut,
      openingCash,
      expectedCash
    };
  }
  async recordCashIO(data) {
    const { rows } = await this.pool.query(
      `INSERT INTO cash_in_out (session_id, business_id, type, amount, reason)
       VALUES ($1, $2, $3, $4, $5) RETURNING *`,
      [data.sessionId, data.businessId, data.type, data.amount, data.reason || "Manual"]
    );
    return rows[0];
  }
  async getCashIOHistory(sessionId) {
    const { rows } = await this.pool.query(
      "SELECT * FROM cash_in_out WHERE session_id = $1 ORDER BY created_at DESC",
      [sessionId]
    );
    return rows;
  }
  async calculateExpectedCash(sessionId, openingCash) {
    const { rows } = await this.pool.query(
      `SELECT SUM(total) as cash_sales FROM sales WHERE session_id = $1 AND payment_type = 'cash'`,
      [sessionId]
    );
    const { rows: ioRows } = await this.pool.query(
      `SELECT
          COALESCE(SUM(CASE WHEN type = 'IN' THEN amount ELSE 0 END), 0) as cash_in,
          COALESCE(SUM(CASE WHEN type = 'OUT' THEN amount ELSE 0 END), 0) as cash_out
        FROM cash_in_out WHERE session_id = $1`,
      [sessionId]
    );
    const cashSales = parseFloat(rows[0].cash_sales) || 0;
    const cashIn = parseFloat(ioRows[0].cash_in) || 0;
    const cashOut = parseFloat(ioRows[0].cash_out) || 0;
    return parseFloat(String(openingCash)) + cashSales + cashIn - cashOut;
  }
  async closeSession(sessionId, businessId, closingCash, expectedCash, closingNote) {
    const { rows } = await this.pool.query(
      `UPDATE pos_sessions
       SET status = 'CLOSED', closing_cash = $1, expected_cash = $2, closed_at = NOW()
       WHERE id = $3 AND business_id = $4 AND status = 'OPEN'
       RETURNING *`,
      [closingCash, expectedCash, sessionId, businessId]
    );
    return rows[0] || null;
  }
};

// src/postgres/PgDashboardRepository.ts
var PgDashboardRepository = class {
  constructor(pool) {
    this.pool = pool;
  }
  async getDashboard(businessId) {
    const { rows: salesRows } = await this.pool.query(
      `SELECT COALESCE(SUM(total), 0) AS today_sales, COUNT(*) AS today_orders
       FROM sales
       WHERE business_id = $1 AND created_at >= CURRENT_DATE`,
      [businessId]
    );
    const { rows: profitRows } = await this.pool.query(
      `SELECT COALESCE(SUM(si.quantity * (si.unit_price - p.cost_price)), 0) AS today_profit
       FROM sale_items si
       JOIN sales s ON si.sale_id = s.id
       JOIN products p ON si.product_id = p.id
       WHERE s.business_id = $1 AND s.created_at >= CURRENT_DATE`,
      [businessId]
    );
    const { rows: lowStockRows } = await this.pool.query(
      `SELECT COUNT(*) AS low_stock_count
       FROM products
       WHERE business_id = $1 AND stock <= low_stock_threshold`,
      [businessId]
    );
    const { rows: topProducts } = await this.pool.query(
      `SELECT p.id, p.name, p.barcode, SUM(si.quantity) AS total_sold, SUM(si.total_price) AS total_revenue
       FROM sale_items si
       JOIN sales s ON si.sale_id = s.id
       JOIN products p ON si.product_id = p.id
       WHERE s.business_id = $1 AND s.created_at >= NOW() - INTERVAL '30 days'
       GROUP BY p.id, p.name, p.barcode
       ORDER BY total_sold DESC
       LIMIT 5`,
      [businessId]
    );
    return {
      todaySales: parseFloat(salesRows[0].today_sales),
      todayOrders: parseInt(salesRows[0].today_orders),
      todayProfit: parseFloat(profitRows[0].today_profit),
      lowStockCount: parseInt(lowStockRows[0].low_stock_count),
      topProducts
    };
  }
};

// src/postgres/PgSyncRepository.ts
var PgSyncRepository = class {
  constructor(pool) {
    this.pool = pool;
  }
  /**
   * Retrieves all records that have changed since the provided sequence number.
   * Efficiently queries only requested tables using the `seq` index.
   */
  async getChangedRecords(businessId, sinceSeq, tables) {
    const results = {};
    const allowedTables = ["products", "customers", "sales"];
    for (const table of tables) {
      if (!allowedTables.includes(table)) continue;
      if (table === "sales") {
        const { rows } = await this.pool.query(
          `SELECT s.*, 
                  json_agg(json_build_object(
                    'product_id', si.product_id,
                    'quantity', si.quantity,
                    'unit_price', si.unit_price,
                    'total_price', si.total_price
                  )) AS items
           FROM sales s
           LEFT JOIN sale_items si ON si.sale_id = s.id
           WHERE s.business_id = $1 AND s.seq > $2
           GROUP BY s.id
           ORDER BY s.seq ASC
           LIMIT 500`,
          [businessId, sinceSeq]
        );
        results[table] = rows;
      } else {
        const { rows } = await this.pool.query(
          `SELECT * FROM ${table} WHERE business_id = $1 AND seq > $2 ORDER BY seq ASC LIMIT 500`,
          [businessId, sinceSeq]
        );
        results[table] = rows;
      }
    }
    return results;
  }
  /**
   * Gets the current global sequence number for the business.
   */
  async getCurrentSequence(businessId) {
    const { rows } = await this.pool.query(
      "SELECT sequence_number FROM businesses WHERE id = $1",
      [businessId]
    );
    return rows.length > 0 ? parseInt(rows[0].sequence_number, 10) : 0;
  }
  /**
   * Checks if an idempotency key has already been processed.
   * Returns the previous result if it exists.
   */
  async checkIdempotencyKey(businessId, key) {
    const { rows } = await this.pool.query(
      "SELECT result FROM idempotency_keys WHERE business_id = $1 AND key = $2",
      [businessId, key]
    );
    return rows.length > 0 ? rows[0].result : null;
  }
  /**
   * Records that an idempotency key was successfully processed, storing the result.
   */
  async recordIdempotencyKey(businessId, key, result) {
    await this.pool.query(
      `INSERT INTO idempotency_keys (key, business_id, result) 
       VALUES ($1, $2, $3)
       ON CONFLICT (key) DO UPDATE SET result = EXCLUDED.result`,
      [key, businessId, JSON.stringify(result)]
    );
  }
};
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  PgCustomerRepository,
  PgDashboardRepository,
  PgInventoryRepository,
  PgProductRepository,
  PgSaleRepository,
  PgSessionRepository,
  PgSyncRepository
});
