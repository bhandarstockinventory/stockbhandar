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
  DexieRepository: () => DexieRepository,
  PgBrandRepository: () => PgBrandRepository,
  PgCategoryRepository: () => PgCategoryRepository,
  PgCustomerRepository: () => PgCustomerRepository,
  PgDashboardRepository: () => PgDashboardRepository,
  PgExpenseRepository: () => PgExpenseRepository,
  PgInventoryRepository: () => PgInventoryRepository,
  PgInvoiceRepository: () => PgInvoiceRepository,
  PgPriceListRepository: () => PgPriceListRepository,
  PgProductRepository: () => PgProductRepository,
  PgReportRepository: () => PgReportRepository,
  PgReturnRepository: () => PgReturnRepository,
  PgSaleRepository: () => PgSaleRepository,
  PgSessionRepository: () => PgSessionRepository,
  PgSettingsRepository: () => PgSettingsRepository,
  PgSupplierRepository: () => PgSupplierRepository,
  PgSyncRepository: () => PgSyncRepository,
  PgTaxRateRepository: () => PgTaxRateRepository,
  PgTeamRepository: () => PgTeamRepository,
  PgUnitRepository: () => PgUnitRepository,
  PgUserRepository: () => PgUserRepository,
  PostgresRepository: () => PostgresRepository
});
module.exports = __toCommonJS(index_exports);

// src/postgres/PgProductRepository.ts
var import_database = require("@app/database");
var import_catalog = require("@app/catalog");
var PgProductRepository = class {
  async save(product) {
    throw new Error("save() is deprecated. Backend uses upsertSnapshot() as Event Consumer.");
  }
  async upsertSnapshot(state) {
    await import_database.db.transaction(async (tx) => {
      const pId = state.productId || state.id;
      const existing = await tx.select().from(import_database.products).where((0, import_database.eq)(import_database.products.id, pId));
      if (existing.length > 0) {
        await tx.update(import_database.products).set({
          name: state.name,
          sku: state.sku,
          isActive: state.isActive ?? true,
          updatedAt: /* @__PURE__ */ new Date()
        }).where((0, import_database.eq)(import_database.products.id, pId));
      } else {
        await tx.insert(import_database.products).values({
          id: pId,
          tenantId: String(state.businessId || 1),
          businessId: String(state.businessId || 1),
          name: state.name,
          sku: state.sku,
          isActive: state.isActive ?? true
        });
      }
      await tx.delete(import_database.product_barcodes).where((0, import_database.eq)(import_database.product_barcodes.productId, pId));
      if (state.barcodes && state.barcodes.length > 0) {
        await tx.insert(import_database.product_barcodes).values(
          state.barcodes.map((b) => ({
            id: crypto.randomUUID(),
            tenantId: String(state.businessId || 1),
            productId: pId,
            barcode: b.barcode,
            barcodeType: b.barcodeType || "EAN13",
            isPrimary: b.isPrimary || false
          }))
        );
      }
      await tx.delete(import_database.product_prices).where((0, import_database.eq)(import_database.product_prices.productId, pId));
      if (state.prices && state.prices.length > 0) {
        await tx.insert(import_database.product_prices).values(
          state.prices.map((p) => ({
            id: crypto.randomUUID(),
            tenantId: String(state.businessId || 1),
            productId: pId,
            priceListId: String(p.priceListId),
            price: p.price.toString(),
            currency: p.currency || "INR",
            effectiveFrom: new Date(p.effectiveFrom || Date.now()),
            effectiveTo: p.effectiveTo ? new Date(p.effectiveTo) : void 0,
            minimumQuantity: (p.minimumQuantity || 1).toString()
          }))
        );
      }
    });
  }
  async findById(id, businessId) {
    const row = await import_database.db.query.products.findFirst({
      where: (0, import_database.and)((0, import_database.eq)(import_database.products.id, id), (0, import_database.eq)(import_database.products.businessId, String(businessId)))
    });
    if (!row) return null;
    const barcodes = await import_database.db.select().from(import_database.product_barcodes).where((0, import_database.eq)(import_database.product_barcodes.productId, id));
    const prices = await import_database.db.select().from(import_database.product_prices).where((0, import_database.eq)(import_database.product_prices.productId, id));
    return import_catalog.CatalogProduct.reconstitute({
      id: row.id,
      businessId: row.businessId,
      unitId: row.unitId || void 0,
      taxRateId: row.taxRateId || void 0,
      name: row.name,
      sku: row.sku || void 0,
      isActive: row.isActive ?? true,
      barcodes: barcodes.map((b) => ({
        barcode: b.barcode,
        barcodeType: b.barcodeType,
        isPrimary: b.isPrimary ?? false
      })),
      prices: prices.map((p) => ({
        priceListId: p.priceListId,
        price: parseFloat(p.price),
        currency: p.currency,
        effectiveFrom: p.effectiveFrom,
        effectiveTo: p.effectiveTo || void 0,
        minimumQuantity: parseFloat(p.minimumQuantity)
      }))
    });
  }
  async findByBarcode(barcode, businessId) {
    const [barcodeRecord] = await import_database.db.select().from(import_database.product_barcodes).where((0, import_database.eq)(import_database.product_barcodes.barcode, barcode));
    if (!barcodeRecord) return null;
    return this.findById(barcodeRecord.productId, businessId);
  }
  async findBySku(sku, businessId) {
    const row = await import_database.db.query.products.findFirst({
      where: (0, import_database.and)((0, import_database.eq)(import_database.products.sku, sku), (0, import_database.eq)(import_database.products.businessId, String(businessId)))
    });
    if (!row) return null;
    return this.findById(row.id, businessId);
  }
};

// src/postgres/PgSaleRepository.ts
var import_database2 = require("@app/database");
var PgSaleRepository = class {
  async save(sale, tx) {
    throw new Error("save() is deprecated. Backend uses upsertSnapshot() as Event Consumer.");
  }
  async upsertSnapshot(state) {
    await import_database2.db.transaction(async (tx) => {
      const saleId = state.id || state.saleId;
      const existing = await tx.select().from(import_database2.sales).where((0, import_database2.eq)(import_database2.sales.id, saleId));
      if (existing.length > 0) {
        return;
      }
      await tx.insert(import_database2.sales).values({
        id: saleId,
        tenantId: String(state.businessId || 1),
        storeId: String(state.storeId || state.businessId || 1),
        userId: String(state.userId || 1),
        customerId: state.customerId ? String(state.customerId) : null,
        registerSessionId: String(state.registerSessionId || "default"),
        terminalId: state.terminalId || "web-1",
        businessTransactionId: String(state.businessTransactionId || "default-txn"),
        idempotencyKey: state.idempotencyKey || saleId,
        subtotal: state.subtotal.toString(),
        taxTotal: state.taxTotal.toString(),
        discountTotal: state.discountTotal.toString(),
        total: state.total.toString(),
        status: state.status || "completed",
        createdAt: new Date(state.timestamp || Date.now())
      });
      if (state.items && state.items.length > 0) {
        const itemsData = state.items.map((item) => ({
          id: crypto.randomUUID(),
          tenantId: String(state.businessId || 1),
          saleId,
          productId: item.productId,
          quantity: item.quantity.toString(),
          unitPrice: item.unitPrice.toString(),
          lineTotal: item.lineTotal.toString(),
          taxAmount: (item.taxAmount || 0).toString(),
          discountAmount: (item.discountAmount || 0).toString()
        }));
        await tx.insert(import_database2.sale_items).values(itemsData);
      }
      if (state.payments && state.payments.length > 0) {
        const paymentsData = state.payments.map((payment) => ({
          id: crypto.randomUUID(),
          tenantId: String(state.businessId || 1),
          saleId,
          businessId: String(state.businessId || 1),
          method: payment.method,
          amount: payment.amount.toString(),
          status: payment.status || "completed",
          provider: payment.provider,
          referenceNumber: payment.referenceNumber
        }));
        await tx.insert(import_database2.payments).values(paymentsData);
      }
    });
  }
  async findById(id, businessId) {
    const saleRow = await import_database2.db.query.sales.findFirst({
      where: (0, import_database2.and)((0, import_database2.eq)(import_database2.sales.id, id), (0, import_database2.eq)(import_database2.sales.tenantId, String(businessId)))
    });
    if (!saleRow) return null;
    const itemsRows = await import_database2.db.query.sale_items.findMany({
      where: (0, import_database2.eq)(import_database2.sale_items.saleId, id)
    });
    const paymentsRows = await import_database2.db.query.payments.findMany({
      where: (0, import_database2.eq)(import_database2.payments.saleId, id)
    });
    return {
      ...saleRow,
      items: itemsRows,
      payments: paymentsRows
    };
  }
  async checkIdempotency(idempotencyKey) {
    const existing = await import_database2.db.query.sales.findFirst({
      where: (0, import_database2.eq)(import_database2.sales.idempotencyKey, idempotencyKey)
    });
    return !!existing;
  }
};

// src/postgres/PgInventoryRepository.ts
var import_database3 = require("@app/database");
var import_database4 = require("@app/database");
var PgInventoryRepository = class {
  async recordMovement(movement, transaction) {
    const state = movement.state;
    await import_database3.db.transaction(async (tx) => {
      const productIdNum = parseInt(state.productId, 10);
      const locationIdNum = parseInt(state.locationId, 10);
      await tx.insert(import_database4.stock_movements).values({
        businessTransactionId: state.referenceId || `INV-${Date.now()}`,
        productId: productIdNum,
        locationId: locationIdNum,
        quantity: state.quantity.toString(),
        type: state.type,
        referenceType: "MANUAL",
        referenceId: state.referenceId,
        reason: state.notes,
        occurredAt: /* @__PURE__ */ new Date()
      });
      const [existingLevel] = await tx.select().from(import_database4.stock_levels).where((0, import_database3.and)((0, import_database3.eq)(import_database4.stock_levels.productId, productIdNum), (0, import_database3.eq)(import_database4.stock_levels.locationId, locationIdNum)));
      if (existingLevel) {
        const newCurrent = Number(existingLevel.currentQuantity) + state.quantity;
        const newAvailable = newCurrent - Number(existingLevel.reservedQuantity);
        await tx.update(import_database4.stock_levels).set({
          currentQuantity: newCurrent.toString(),
          availableQuantity: newAvailable.toString(),
          updatedAt: /* @__PURE__ */ new Date()
        }).where((0, import_database3.eq)(import_database4.stock_levels.id, existingLevel.id));
      } else {
        const newAvailable = state.quantity;
        await tx.insert(import_database4.stock_levels).values({
          productId: productIdNum,
          locationId: locationIdNum,
          currentQuantity: state.quantity.toString(),
          reservedQuantity: "0",
          availableQuantity: newAvailable.toString()
        });
      }
    });
  }
  async getStockLevel(productId, locationId) {
    const productIdNum = parseInt(productId, 10);
    const locationIdNum = parseInt(locationId, 10);
    const [level] = await import_database3.db.select().from(import_database4.stock_levels).where((0, import_database3.and)((0, import_database3.eq)(import_database4.stock_levels.productId, productIdNum), (0, import_database3.eq)(import_database4.stock_levels.locationId, locationIdNum)));
    return level || null;
  }
};

// src/postgres/PgCustomerRepository.ts
var import_crm = require("@app/crm");
var import_database5 = require("@app/database");
var PgCustomerRepository = class {
  async save(customer) {
    throw new Error("save() is deprecated. Backend uses upsertSnapshot() as Event Consumer.");
  }
  async upsertSnapshot(state) {
    const customerId = state.id || state.customerId;
    const existing = await import_database5.db.select().from(import_database5.customers).where((0, import_database5.eq)(import_database5.customers.id, customerId));
    const fullName = state.name || `${state.firstName || ""} ${state.lastName || ""}`.trim();
    if (existing.length > 0) {
      await import_database5.db.update(import_database5.customers).set({
        name: fullName,
        phone: state.phone || "",
        email: state.email || "",
        isActive: state.isActive ?? true,
        updatedAt: /* @__PURE__ */ new Date()
      }).where((0, import_database5.eq)(import_database5.customers.id, customerId));
    } else {
      await import_database5.db.insert(import_database5.customers).values({
        id: customerId,
        businessId: state.businessId || 1,
        name: fullName,
        phone: state.phone || "",
        email: state.email || "",
        isActive: state.isActive ?? true
      });
    }
  }
  async findById(id, businessId) {
    const result = await import_database5.db.query.customers.findFirst({
      where: (0, import_database5.and)((0, import_database5.eq)(import_database5.customers.id, id), (0, import_database5.eq)(import_database5.customers.businessId, businessId))
    });
    if (!result) return null;
    return this.mapToAggregate(result);
  }
  async search(businessId, query) {
    const conditions = [(0, import_database5.eq)(import_database5.customers.businessId, businessId)];
    if (query) {
      conditions.push((0, import_database5.or)(
        (0, import_database5.ilike)(import_database5.customers.name, `%${query}%`),
        (0, import_database5.ilike)(import_database5.customers.phone, `%${query}%`)
      ));
    }
    const results = await import_database5.db.query.customers.findMany({
      where: (0, import_database5.and)(...conditions),
      limit: 50
    });
    return results.map((r) => this.mapToAggregate(r));
  }
  async getCustomerBalance(id, businessId) {
    const result = await import_database5.db.select({ total: (0, import_database5.sum)(import_database5.customer_ledger.amount) }).from(import_database5.customer_ledger).where((0, import_database5.and)((0, import_database5.eq)(import_database5.customer_ledger.customerId, id), (0, import_database5.eq)(import_database5.customer_ledger.businessId, businessId)));
    return result[0]?.total ? parseFloat(result[0].total) : 0;
  }
  mapToAggregate(row) {
    const parts = (row.name || "").split(" ");
    const firstName = parts[0] || "";
    const lastName = parts.slice(1).join(" ") || "";
    return import_crm.CustomerAggregate.reconstitute({
      id: row.id.toString(),
      businessId: row.businessId,
      firstName,
      lastName,
      phone: row.phone,
      email: row.email,
      isActive: row.isActive,
      customerNumber: row.id.toString(),
      type: "INDIVIDUAL",
      creditLimit: 0,
      storeCredit: 0,
      loyaltyTier: "STANDARD",
      lifetimeValue: 0,
      tags: []
    });
  }
};

// src/postgres/PgSessionRepository.ts
var PgSessionRepository = class {
  constructor(pool, logger) {
    this.pool = pool;
    this.logger = logger;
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
  constructor(pool, logger) {
    this.pool = pool;
    this.logger = logger;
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
  constructor(pool, logger) {
    this.pool = pool;
    this.logger = logger;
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

// src/postgres/PgTeamRepository.ts
var PgTeamRepository = class {
  constructor(pool, logger) {
    this.pool = pool;
    this.logger = logger;
  }
  async logActivity(businessId, userId, action, entityType, entityId, details, ip) {
    try {
      await this.pool.query(
        `INSERT INTO audit_logs (business_id, user_id, action, entity_type, entity_id, details, ip_address)
         VALUES ($1,$2,$3,$4,$5,$6,$7)`,
        [businessId, userId, action, entityType, entityId, details ? JSON.stringify(details) : null, ip]
      );
    } catch (e) {
      this.logger?.error("Audit log error:", e.message);
    }
  }
  async getAuditLogs(businessId, limit, offset, action, userId) {
    let query = `SELECT al.*, u.name as user_name FROM audit_logs al LEFT JOIN users u ON al.user_id = u.id WHERE al.business_id = $1`;
    const params = [businessId];
    let idx = 2;
    if (action) {
      query += ` AND al.action = $${idx}`;
      params.push(action);
      idx++;
    }
    if (userId) {
      query += ` AND al.user_id = $${idx}`;
      params.push(userId);
      idx++;
    }
    query += ` ORDER BY al.created_at DESC LIMIT $${idx} OFFSET $${idx + 1}`;
    params.push(limit, offset);
    const { rows } = await this.pool.query(query, params);
    return rows;
  }
};

// src/common/RepositoryBase.ts
var RepositoryBase = class {
};

// src/postgres/PostgresRepository.ts
var import_platform = require("@app/platform");
var SqlExpressionCompiler = class {
  static compile(expr, allowedFields) {
    const params = [];
    const build = (e) => {
      if (e.operator === "AND") return `(${build(e.left)} AND ${build(e.right)})`;
      if (e.operator === "OR") return `(${build(e.left)} OR ${build(e.right)})`;
      if (e.operator === "NOT") return `(NOT ${build(e.left)})`;
      const fieldName = this.toSnakeCase(e.field);
      if (!allowedFields.includes(e.field) && !allowedFields.includes(fieldName)) {
        throw new Error(`SecurityException: Unregistered or invalid sort/filter field: ${e.field}`);
      }
      params.push(e.value);
      const paramPlaceholder = `$${params.length}`;
      let sqlOp = "=";
      if (e.operator === "NEQ") sqlOp = "!=";
      else if (e.operator === "GT") sqlOp = ">";
      else if (e.operator === "GTE") sqlOp = ">=";
      else if (e.operator === "LT") sqlOp = "<";
      else if (e.operator === "LTE") sqlOp = "<=";
      else if (e.operator === "LIKE") sqlOp = "ILIKE";
      else if (e.operator === "IN") sqlOp = "IN";
      return `${fieldName} ${sqlOp} ${paramPlaceholder}`;
    };
    const sql3 = build(expr);
    return { sql: sql3, params };
  }
  static toSnakeCase(str) {
    return str.replace(/[A-Z]/g, (letter) => `_${letter.toLowerCase()}`);
  }
};
var PostgresRepository = class extends RepositoryBase {
  constructor(pool, metadata, mapper, eventStore, outbox, logger) {
    super();
    this.pool = pool;
    this.metadata = metadata;
    this.mapper = mapper;
    this.eventStore = eventStore;
    this.outbox = outbox;
    this.logger = logger;
  }
  getExecutor(tx) {
    return tx && tx.client ? tx.client : this.pool;
  }
  async findById(id) {
    const filter = this.metadata.capabilities.softDelete ? "AND deleted_at IS NULL" : "";
    const { rows } = await this.pool.query(
      `SELECT * FROM ${this.metadata.tableName} WHERE id = $1 ${filter}`,
      [id]
    );
    if (rows.length === 0) return null;
    return this.mapper.toDomain(rows[0]);
  }
  async exists(id) {
    const filter = this.metadata.capabilities.softDelete ? "AND deleted_at IS NULL" : "";
    const { rows } = await this.pool.query(
      `SELECT 1 FROM ${this.metadata.tableName} WHERE id = $1 ${filter}`,
      [id]
    );
    return rows.length > 0;
  }
  async save(aggregate, expectedVersion, tx) {
    const executor = this.getExecutor(tx);
    if (expectedVersion !== void 0 && this.metadata.capabilities.optimisticConcurrency) {
      const { rows } = await executor.query(
        `SELECT version FROM ${this.metadata.tableName} WHERE id = $1`,
        [aggregate.id]
      );
      if (rows.length > 0 && rows[0].version !== expectedVersion) {
        throw new import_platform.ConcurrencyException(`Aggregate version mismatch. Expected ${expectedVersion}, got ${rows[0].version}`);
      }
    }
    const snapshot = this.mapper.toPersistence(aggregate);
    const keys = Object.keys(snapshot);
    const values = Object.values(snapshot);
    const setClause = keys.map((k) => `${k} = EXCLUDED.${k}`).join(", ");
    const columns = keys.join(", ");
    const placeholders = keys.map((_, i) => `$${i + 1}`).join(", ");
    const query = `
      INSERT INTO ${this.metadata.tableName} (${columns})
      VALUES (${placeholders})
      ON CONFLICT (id) DO UPDATE SET ${setClause}, updated_at = NOW()
    `;
    await executor.query(query, values);
    if (this.eventStore && this.outbox) {
      const events = aggregate.getDomainEvents();
      if (events.length > 0) {
        const storedEvents = events.map((e) => ({
          id: e.id,
          tenantId: e.tenantId || aggregate.tenantId?.() || "global",
          aggregateId: e.aggregateId,
          aggregateType: this.metadata.aggregateName,
          version: aggregate.version,
          eventType: e.type,
          payload: e.payload,
          metadata: e.metadata || {},
          occurredAt: e.occurredAt?.getTime() || Date.now()
        }));
        await this.eventStore.appendEvents(aggregate.id, aggregate.version - events.length, storedEvents, tx);
        await this.outbox.appendMessages(events.map((e) => ({
          id: e.id,
          eventId: e.id,
          eventType: e.type,
          aggregateId: e.aggregateId,
          payload: e.payload,
          metadata: e.metadata || {},
          state: "PENDING",
          retryCount: 0,
          createdAt: Date.now()
        })), tx);
        aggregate.clearDomainEvents();
      }
    }
  }
  async delete(id, tx) {
    const executor = this.getExecutor(tx);
    if (this.metadata.capabilities.softDelete) {
      await executor.query(
        `UPDATE ${this.metadata.tableName} SET deleted_at = NOW(), updated_at = NOW() WHERE id = $1`,
        [id]
      );
    } else {
      await executor.query(
        `DELETE FROM ${this.metadata.tableName} WHERE id = $1`,
        [id]
      );
    }
  }
  async findMatching(specification, sort, page) {
    const { sql: sql3, params } = SqlExpressionCompiler.compile(specification.toExpression(), this.metadata.indexes);
    const filter = this.metadata.capabilities.softDelete ? "AND deleted_at IS NULL" : "";
    let query = `SELECT * FROM ${this.metadata.tableName} WHERE ${sql3} ${filter}`;
    if (sort && sort.length > 0) {
      for (const s of sort) {
        if (!this.metadata.indexes.includes(s.field)) {
          throw new Error(`SecurityException: Sort field ${s.field} is not indexed.`);
        }
      }
      const order = sort.map((s) => `${s.field} ${s.direction}`).join(", ");
      query += ` ORDER BY ${order}`;
    } else {
      query += ` ORDER BY created_at DESC`;
    }
    if (page) {
      if (page.limit !== void 0) {
        params.push(page.limit);
        query += ` LIMIT $${params.length}`;
      }
      if (page.offset !== void 0) {
        params.push(page.offset);
        query += ` OFFSET $${params.length}`;
      }
    }
    const { rows } = await this.pool.query(query, params);
    return rows.map((r) => this.mapper.toDomain(r));
  }
  async *stream(specification, sort) {
    const records = await this.findMatching(specification, sort);
    for (const record of records) {
      yield record;
    }
  }
  async count(specification) {
    const { sql: sql3, params } = SqlExpressionCompiler.compile(specification.toExpression(), this.metadata.indexes);
    const filter = this.metadata.capabilities.softDelete ? "AND deleted_at IS NULL" : "";
    const query = `SELECT COUNT(*) as count FROM ${this.metadata.tableName} WHERE ${sql3} ${filter}`;
    const { rows } = await this.pool.query(query, params);
    return parseInt(rows[0].count, 10);
  }
};

// src/postgres/PgUserRepository.ts
var import_identity = require("@app/identity");
var import_shared = require("@app/shared");
var UserMapper = class {
  constructor() {
    this.schemaVersion = 1;
  }
  toDomain(raw) {
    return new import_identity.User(
      raw.id,
      raw.version ?? 1,
      raw.deleted_at !== null && raw.deleted_at !== void 0,
      raw.created_at ? new Date(raw.created_at).getTime() : Date.now(),
      raw.updated_at ? new Date(raw.updated_at).getTime() : Date.now(),
      {
        tenantId: raw.tenant_id,
        businessId: raw.business_id,
        name: raw.name,
        phone: raw.phone,
        email: raw.email || null,
        passwordHash: raw.password_hash,
        role: new import_shared.Role(raw.role),
        isActive: raw.is_active ?? true
      }
    );
  }
  toPersistence(aggregate) {
    return {
      id: aggregate.id,
      version: aggregate.version,
      tenant_id: aggregate.tenantId(),
      business_id: aggregate.businessId(),
      name: aggregate.name(),
      phone: aggregate.phone(),
      email: aggregate.email(),
      password_hash: aggregate.passwordHash(),
      role: aggregate.role().value,
      is_active: aggregate.isActive()
    };
  }
};
var userMetadata = {
  tableName: "users",
  aggregateName: "User",
  schemaVersion: 1,
  indexes: ["id", "tenant_id", "business_id", "phone", "is_active", "role"],
  capabilities: {
    softDelete: true,
    tenantIsolation: true,
    optimisticConcurrency: true,
    auditLog: true
  }
};
var PgUserRepository = class extends PostgresRepository {
  constructor(pool, eventStore, outbox) {
    super(pool, userMetadata, new UserMapper(), eventStore, outbox);
  }
  async findByPhone(phone, tenantId) {
    const filter = this.metadata.capabilities.softDelete ? "AND deleted_at IS NULL" : "";
    const { rows } = await this.pool.query(
      `SELECT * FROM ${this.metadata.tableName} WHERE phone = $1 AND tenant_id = $2 ${filter}`,
      [phone, tenantId]
    );
    if (rows.length === 0) return null;
    return this.mapper.toDomain(rows[0]);
  }
};

// src/postgres/PgSupplierRepository.ts
var PgSupplierRepository = class {
  constructor(pool, logger) {
    this.pool = pool;
    this.logger = logger;
  }
  async createSupplier(businessId, data) {
    const { rows } = await this.pool.query(
      `INSERT INTO suppliers (business_id, name, contact_person, phone, email, gstin, address, city, state_code, payment_terms, notes)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11) RETURNING *`,
      [
        businessId,
        data.name,
        data.contactPerson || null,
        data.phone || null,
        data.email || null,
        data.gstin || null,
        data.address || null,
        data.city || null,
        data.stateCode || null,
        data.paymentTerms,
        data.notes || null
      ]
    );
    return rows[0];
  }
  async getSuppliers(businessId) {
    const { rows } = await this.pool.query(
      `SELECT * FROM suppliers WHERE business_id = $1 AND is_active = true ORDER BY name ASC`,
      [businessId]
    );
    return rows;
  }
  async getSupplierById(id, businessId) {
    const { rows } = await this.pool.query(
      `SELECT * FROM suppliers WHERE id = $1 AND business_id = $2`,
      [id, businessId]
    );
    return rows[0] || null;
  }
  async updateSupplier(id, businessId, data) {
    const { rows } = await this.pool.query(
      `UPDATE suppliers SET name=$1, contact_person=$2, phone=$3, email=$4, gstin=$5, address=$6, city=$7,
       state_code=$8, payment_terms=$9, notes=$10, updated_at=NOW()
       WHERE id=$11 AND business_id=$12 RETURNING *`,
      [
        data.name,
        data.contactPerson,
        data.phone,
        data.email,
        data.gstin,
        data.address,
        data.city,
        data.stateCode,
        data.paymentTerms,
        data.notes,
        id,
        businessId
      ]
    );
    return rows[0] || null;
  }
  async generatePONumber(businessId) {
    const now = /* @__PURE__ */ new Date();
    const fy = now.getMonth() >= 3 ? now.getFullYear() : now.getFullYear() - 1;
    const prefix = `PO-${fy}-${fy + 1}-`;
    const { rows } = await this.pool.query(
      `SELECT po_number FROM purchase_orders WHERE business_id = $1 AND po_number LIKE $2 ORDER BY id DESC LIMIT 1`,
      [businessId, prefix + "%"]
    );
    let seq = 1;
    if (rows.length > 0) {
      const parts = rows[0].po_number.split("-");
      seq = parseInt(parts[parts.length - 1], 10) + 1;
    }
    return `${prefix}${String(seq).padStart(5, "0")}`;
  }
  async createPO(businessId, userId, data) {
    const { supplierId, items, expectedDelivery, notes } = data;
    const client = await this.pool.connect();
    try {
      await client.query("BEGIN");
      let subtotal = 0, totalGst = 0;
      const resolvedItems = [];
      for (const item of items) {
        const lineTotal = item.quantity * item.unitCost;
        const lineGst = lineTotal * (item.gstPercent / 100);
        subtotal += lineTotal;
        totalGst += lineGst;
        resolvedItems.push({ ...item, total: parseFloat((lineTotal + lineGst).toFixed(2)) });
      }
      const grandTotal = parseFloat((subtotal + totalGst).toFixed(2));
      const poNumber = await this.generatePONumber(businessId);
      const { rows } = await client.query(
        `INSERT INTO purchase_orders (business_id, supplier_id, po_number, expected_delivery, subtotal, gst_amount, grand_total, notes, created_by)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9) RETURNING *`,
        [businessId, supplierId, poNumber, expectedDelivery || null, subtotal, totalGst, grandTotal, notes || null, userId]
      );
      const po = rows[0];
      for (const item of resolvedItems) {
        await client.query(
          `INSERT INTO purchase_order_items (po_id, product_id, description, quantity, unit_cost, gst_percent, total)
           VALUES ($1,$2,$3,$4,$5,$6,$7)`,
          [po.id, item.productId || null, item.description || "", item.quantity, item.unitCost, item.gstPercent, item.total]
        );
      }
      await client.query("COMMIT");
      return { ...po, items: resolvedItems };
    } catch (err) {
      await client.query("ROLLBACK");
      throw err;
    } finally {
      client.release();
    }
  }
  async getPOs(businessId, status, limit = 50, offset = 0) {
    let query = `SELECT po.*, s.name as supplier_name FROM purchase_orders po
                 JOIN suppliers s ON po.supplier_id = s.id WHERE po.business_id = $1`;
    const params = [businessId];
    let idx = 2;
    if (status) {
      query += ` AND po.status = $${idx}`;
      params.push(status);
      idx++;
    }
    query += ` ORDER BY po.created_at DESC LIMIT $${idx} OFFSET $${idx + 1}`;
    params.push(limit, offset);
    const { rows } = await this.pool.query(query, params);
    return rows;
  }
  async getPOById(id, businessId) {
    const { rows: poRows } = await this.pool.query(
      `SELECT po.*, s.name as supplier_name, s.phone as supplier_phone, s.gstin as supplier_gstin
       FROM purchase_orders po JOIN suppliers s ON po.supplier_id = s.id
       WHERE po.id = $1 AND po.business_id = $2`,
      [id, businessId]
    );
    if (poRows.length === 0) return null;
    const { rows: items } = await this.pool.query(
      `SELECT poi.*, p.name as product_name FROM purchase_order_items poi
       LEFT JOIN products p ON poi.product_id = p.id WHERE poi.po_id = $1 ORDER BY poi.id`,
      [id]
    );
    return { ...poRows[0], items };
  }
  async receivePO(id, businessId) {
    const client = await this.pool.connect();
    try {
      await client.query("BEGIN");
      const { rows: poRows } = await client.query(
        `SELECT * FROM purchase_orders WHERE id = $1 AND business_id = $2 AND status != 'RECEIVED'`,
        [id, businessId]
      );
      if (poRows.length === 0) {
        await client.query("ROLLBACK");
        return false;
      }
      const { rows: items } = await client.query(
        `SELECT * FROM purchase_order_items WHERE po_id = $1`,
        [id]
      );
      for (const item of items) {
        if (item.product_id) {
          await client.query(
            `UPDATE products SET stock = stock + $1, cost_price = $2, updated_at = NOW() WHERE id = $3 AND business_id = $4`,
            [item.quantity, item.unit_cost, item.product_id, businessId]
          );
          await client.query(
            `INSERT INTO inventory_logs (product_id, business_id, change, reason) VALUES ($1,$2,$3,$4)`,
            [item.product_id, businessId, item.quantity, `PO ${poRows[0].po_number} received`]
          );
          await client.query(
            `UPDATE purchase_order_items SET received_qty = $1 WHERE id = $2`,
            [item.quantity, item.id]
          );
        }
      }
      await client.query(
        `UPDATE purchase_orders SET status = 'RECEIVED', received_at = NOW(), updated_at = NOW() WHERE id = $1`,
        [id]
      );
      await client.query("COMMIT");
      return true;
    } catch (err) {
      await client.query("ROLLBACK");
      throw err;
    } finally {
      client.release();
    }
  }
};

// src/postgres/PgSettingsRepository.ts
var PgSettingsRepository = class {
  constructor(pool, logger) {
    this.pool = pool;
    this.logger = logger;
  }
  async getBusinessProfile(businessId) {
    const { rows } = await this.pool.query(
      "SELECT name, address, city, state, pincode, pan_number, owner_name, phone, email, logo_url, currency, tax_label, upi_id FROM businesses WHERE id = $1",
      [businessId]
    );
    return rows[0] || null;
  }
  async updateBusinessProfile(businessId, data) {
    const { name, address, city, state, pincode, panNumber, ownerName, phone, email, currency, taxLabel, upiId } = data;
    const { rows } = await this.pool.query(
      `UPDATE businesses 
       SET name = $1, address = $2, city = $3, state = $4, pincode = $5, pan_number = $6, owner_name = $7, phone = $8, email = $9, currency = $10, tax_label = $11, upi_id = $12
       WHERE id = $13 RETURNING *`,
      [name, address, city, state, pincode, panNumber, ownerName, phone, email, currency || "INR", taxLabel || "GST", upiId || null, businessId]
    );
    return rows[0] || null;
  }
  async getSubscriptionDetails(businessId) {
    const { rows } = await this.pool.query(`SELECT plan, status, end_date FROM subscriptions WHERE business_id = $1 AND is_active = true ORDER BY end_date DESC LIMIT 1`, [businessId]);
    return { subscription: rows[0] || null, modules: [] };
  }
  async getPosSettings(businessId) {
    let { rows } = await this.pool.query("SELECT * FROM pos_settings WHERE business_id = $1", [businessId]);
    if (rows.length === 0) {
      const { rows: created } = await this.pool.query("INSERT INTO pos_settings (business_id) VALUES ($1) RETURNING *", [businessId]);
      return created[0];
    }
    return rows[0];
  }
  async updatePosSettings(businessId, data) {
    const allowedFields = [
      "receipt_language",
      "receipt_second_language",
      "show_gst_on_receipt",
      "show_hsn_on_receipt",
      "show_mrp_on_receipt",
      "show_savings_on_receipt",
      "receipt_footer_text",
      "receipt_header_text",
      "gst_inclusive_pricing",
      "auto_detect_supply_type",
      "default_gst_slab",
      "enable_mrp_mode",
      "show_discount_on_receipt",
      "allow_below_cost_sale",
      "enable_loose_billing",
      "default_unit",
      "enable_tare_weight",
      "enable_upi_payment",
      "enable_credit_payment",
      "enable_cheque_payment",
      "track_cash_denominations",
      "fssai_license",
      "drug_license",
      "show_fssai_on_receipt",
      "show_drug_license_on_receipt",
      "auto_print_receipt",
      "sound_on_scan",
      "require_customer_for_credit",
      "enable_hold_sale",
      "max_discount_percent",
      "whatsapp_receipt_auto",
      "whatsapp_daily_summary",
      "owner_whatsapp_number"
    ];
    const updates = [];
    const values = [];
    let paramIndex = 1;
    for (const field of allowedFields) {
      if (data[field] !== void 0) {
        updates.push(`${field} = $${paramIndex}`);
        values.push(data[field]);
        paramIndex++;
      }
    }
    if (updates.length === 0) return this.getPosSettings(businessId);
    updates.push(`updated_at = NOW()`);
    values.push(businessId);
    const query = `UPDATE pos_settings SET ${updates.join(", ")} WHERE business_id = $${paramIndex} RETURNING *`;
    const { rows } = await this.pool.query(query, values);
    if (rows.length === 0) {
      await this.pool.query("INSERT INTO pos_settings (business_id) VALUES ($1) ON CONFLICT DO NOTHING", [businessId]);
      const { rows: retryRows } = await this.pool.query(query, values);
      return retryRows[0];
    }
    return rows[0];
  }
  async getProductSettings(businessId) {
    let { rows } = await this.pool.query("SELECT * FROM product_settings WHERE business_id = $1", [businessId]);
    if (rows.length === 0) {
      const { rows: created } = await this.pool.query("INSERT INTO product_settings (business_id) VALUES ($1) RETURNING *", [businessId]);
      return created[0];
    }
    return rows[0];
  }
  async updateProductSettings(businessId, data) {
    const keys = Object.keys(data).filter((k) => k !== "business_id" && k !== "id");
    if (keys.length === 0) return this.getProductSettings(businessId);
    const updates = keys.map((k, i) => `${k} = $${i + 1}`);
    const values = keys.map((k) => data[k]);
    values.push(businessId);
    const query = `UPDATE product_settings SET ${updates.join(", ")} WHERE business_id = $${values.length} RETURNING *`;
    const { rows } = await this.pool.query(query, values);
    if (rows.length === 0) {
      await this.pool.query("INSERT INTO product_settings (business_id) VALUES ($1) ON CONFLICT DO NOTHING", [businessId]);
      const { rows: retryRows } = await this.pool.query(query, values);
      return retryRows[0];
    }
    return rows[0];
  }
  async getInvoiceSettings(businessId) {
    let { rows } = await this.pool.query("SELECT * FROM invoice_settings WHERE business_id = $1", [businessId]);
    if (rows.length === 0) {
      const { rows: created } = await this.pool.query("INSERT INTO invoice_settings (business_id) VALUES ($1) RETURNING *", [businessId]);
      return created[0];
    }
    return rows[0];
  }
  async updateInvoiceSettings(businessId, data) {
    const keys = Object.keys(data).filter((k) => k !== "business_id" && k !== "id");
    if (keys.length === 0) return this.getInvoiceSettings(businessId);
    const updates = keys.map((k, i) => `${k} = $${i + 1}`);
    const values = keys.map((k) => data[k]);
    values.push(businessId);
    const query = `UPDATE invoice_settings SET ${updates.join(", ")} WHERE business_id = $${values.length} RETURNING *`;
    const { rows } = await this.pool.query(query, values);
    if (rows.length === 0) {
      await this.pool.query("INSERT INTO invoice_settings (business_id) VALUES ($1) ON CONFLICT DO NOTHING", [businessId]);
      const { rows: retryRows } = await this.pool.query(query, values);
      return retryRows[0];
    }
    return rows[0];
  }
};

// src/postgres/PgReturnRepository.ts
var PgReturnRepository = class {
  constructor(pool, logger) {
    this.pool = pool;
    this.logger = logger;
  }
  async getNextCreditNoteNumber(businessId, client) {
    const now = /* @__PURE__ */ new Date();
    const fy1 = now.getMonth() >= 3 ? now.getFullYear() : now.getFullYear() - 1;
    const fy2 = fy1 + 1;
    const prefix = `CN-${fy1}-${fy2}-`;
    const { rows } = await client.query(
      `SELECT credit_note_number FROM sales_returns
       WHERE business_id = $1 AND credit_note_number LIKE $2
       ORDER BY id DESC LIMIT 1`,
      [businessId, prefix + "%"]
    );
    const lastNum = rows.length > 0 ? parseInt(rows[0].credit_note_number.replace(prefix, "")) : 0;
    return prefix + String(lastNum + 1).padStart(5, "0");
  }
  async createReturn(businessId, userId, data) {
    const { saleId, items, refundMethod, reason } = data;
    const client = await this.pool.connect();
    try {
      await client.query("BEGIN");
      const { rows: saleRows } = await client.query(
        `SELECT id FROM sales WHERE id = $1 AND business_id = $2`,
        [saleId, businessId]
      );
      if (saleRows.length === 0) {
        await client.query("ROLLBACK");
        throw new Error("Sale not found");
      }
      for (const item of items) {
        const { rows: origItems } = await client.query(
          `SELECT si.quantity as sold_qty, COALESCE(
             (SELECT SUM(ri.quantity) FROM return_items ri JOIN sales_returns sr ON ri.return_id = sr.id
              WHERE sr.sale_id = $1 AND ri.product_id = $2), 0) as already_returned
           FROM sale_items si WHERE si.sale_id = $1 AND si.product_id = $2`,
          [saleId, item.productId]
        );
        if (origItems.length === 0) {
          await client.query("ROLLBACK");
          throw new Error(`Product ${item.productId} not found in sale`);
        }
        const available = parseFloat(origItems[0].sold_qty) - parseFloat(origItems[0].already_returned);
        if (item.quantity > available) {
          await client.query("ROLLBACK");
          throw new Error(`Cannot return ${item.quantity} units of product ${item.productId}. Only ${available} available.`);
        }
      }
      const creditNoteNumber = await this.getNextCreditNoteNumber(businessId, client);
      const subtotal = items.reduce((s, i) => s + i.quantity * i.unitPrice, 0);
      const gstAmount = subtotal * 0.18;
      const totalRefund = subtotal + gstAmount;
      const { rows: returnRows } = await client.query(
        `INSERT INTO sales_returns (business_id, sale_id, credit_note_number, subtotal, gst_amount, total_refund, refund_method, reason, created_by)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9) RETURNING *`,
        [businessId, saleId, creditNoteNumber, subtotal, gstAmount, totalRefund, refundMethod, reason || null, userId]
      );
      const returnId = returnRows[0].id;
      for (const item of items) {
        await client.query(
          `INSERT INTO return_items (return_id, product_id, quantity, unit_price, total_price, reason)
           VALUES ($1,$2,$3,$4,$5,$6)`,
          [returnId, item.productId, item.quantity, item.unitPrice, item.quantity * item.unitPrice, item.reason || null]
        );
        await client.query(
          `UPDATE products SET stock = stock + $1 WHERE id = $2`,
          [item.quantity, item.productId]
        );
        await client.query(
          `INSERT INTO inventory_logs (product_id, business_id, change, reason)
           VALUES ($1,$2,$3,$4)`,
          [item.productId, businessId, item.quantity, `Return: ${creditNoteNumber}`]
        );
      }
      await client.query("COMMIT");
      return returnRows[0];
    } catch (err) {
      await client.query("ROLLBACK");
      throw err;
    } finally {
      client.release();
    }
  }
  async getReturns(businessId, limit = 50, offset = 0) {
    const { rows } = await this.pool.query(
      `SELECT sr.*, s.total as original_sale_total,
              (SELECT string_agg(p.name, ', ') FROM return_items ri JOIN products p ON ri.product_id = p.id WHERE ri.return_id = sr.id) as product_names
       FROM sales_returns sr JOIN sales s ON sr.sale_id = s.id
       WHERE sr.business_id = $1
       ORDER BY sr.created_at DESC LIMIT $2 OFFSET $3`,
      [businessId, limit, offset]
    );
    return rows;
  }
  async getReturnDetail(id, businessId) {
    const { rows: returnRows } = await this.pool.query(
      `SELECT sr.*, s.total as original_sale_total, u.name as created_by_name
       FROM sales_returns sr JOIN sales s ON sr.sale_id = s.id LEFT JOIN users u ON sr.created_by = u.id
       WHERE sr.id = $1 AND sr.business_id = $2`,
      [id, businessId]
    );
    if (returnRows.length === 0) return null;
    const { rows: items } = await this.pool.query(
      `SELECT ri.*, p.name as product_name, p.barcode FROM return_items ri JOIN products p ON ri.product_id = p.id WHERE ri.return_id = $1`,
      [id]
    );
    return { ...returnRows[0], items };
  }
};

// src/postgres/PgReportRepository.ts
var PgReportRepository = class {
  constructor(pool, logger) {
    this.pool = pool;
    this.logger = logger;
  }
  async getDailySaleData(businessId, sessionId) {
    const { rows: sessionRows } = await this.pool.query(
      `SELECT ps.*, u.name as user_name, b.name as business_name
       FROM pos_sessions ps
       JOIN users u ON ps.user_id = u.id
       JOIN businesses b ON ps.business_id = b.id
       WHERE ps.id = $1 AND ps.business_id = $2`,
      [sessionId, businessId]
    );
    if (sessionRows.length === 0) return null;
    const session = sessionRows[0];
    const { rows: sales2 } = await this.pool.query(
      `SELECT s.*, c.name as customer_name
       FROM sales s
       LEFT JOIN customers c ON s.customer_id = c.id
       WHERE s.session_id = $1
       ORDER BY s.created_at ASC`,
      [sessionId]
    );
    const { rows: itemRows } = await this.pool.query(
      `SELECT p.category, p.name as product_name, p.barcode,
              SUM(si.quantity) as total_qty,
              SUM(si.total_price) as total_amount
       FROM sale_items si
       JOIN products p ON si.product_id = p.id
       JOIN sales s ON si.sale_id = s.id
       WHERE s.session_id = $1
       GROUP BY p.category, p.name, p.barcode
       ORDER BY p.category, p.name`,
      [sessionId]
    );
    const { rows: paymentAgg } = await this.pool.query(
      `SELECT payment_type, COUNT(*) as count, SUM(total) as total
       FROM sales WHERE session_id = $1
       GROUP BY payment_type`,
      [sessionId]
    );
    const { rows: cashIO } = await this.pool.query(
      "SELECT * FROM cash_in_out WHERE session_id = $1 ORDER BY created_at ASC",
      [sessionId]
    );
    return { session, sales: sales2, itemRows, paymentAgg, cashIO };
  }
};

// src/postgres/PgInvoiceRepository.ts
var PgInvoiceRepository = class {
  constructor(pool, logger) {
    this.pool = pool;
    this.logger = logger;
  }
  async generateInvoiceNumber(businessId, client) {
    const now = /* @__PURE__ */ new Date();
    const fy = now.getMonth() >= 3 ? now.getFullYear() : now.getFullYear() - 1;
    const prefix = `INV-${fy}-${fy + 1}-`;
    const { rows } = await client.query(
      `SELECT invoice_number FROM invoices 
       WHERE business_id = $1 AND invoice_number LIKE $2 
       ORDER BY id DESC LIMIT 1`,
      [businessId, prefix + "%"]
    );
    let seq = 1;
    if (rows.length > 0) {
      const last = rows[0].invoice_number;
      const parts = last.split("-");
      seq = parseInt(parts[parts.length - 1], 10) + 1;
    }
    return `${prefix}${String(seq).padStart(5, "0")}`;
  }
  calculateGstSplit(taxableAmount, gstPercent, isInterState) {
    const totalGst = taxableAmount * gstPercent / 100;
    if (isInterState) {
      return { cgst: 0, sgst: 0, igst: parseFloat(totalGst.toFixed(2)) };
    }
    const half = totalGst / 2;
    return {
      cgst: parseFloat(half.toFixed(2)),
      sgst: parseFloat(half.toFixed(2)),
      igst: 0
    };
  }
  async createInvoice(businessId, data) {
    const { saleId, customerId, items, discountAmount, notes, dueDate, placeOfSupply } = data;
    const client = await this.pool.connect();
    try {
      await client.query("BEGIN");
      const { rows: bizRows } = await client.query("SELECT state_code, gstin FROM businesses WHERE id = $1", [businessId]);
      const biz = bizRows[0] || {};
      let customerStateCode = placeOfSupply || null;
      let supplyType = "B2C";
      if (customerId) {
        const { rows: custRows } = await client.query("SELECT state_code, gstin FROM customers WHERE id = $1", [customerId]);
        const cust = custRows[0] || {};
        customerStateCode = customerStateCode || cust.state_code;
        supplyType = cust.gstin ? "B2B" : "B2C";
      }
      const isInterState = biz.state_code && customerStateCode && biz.state_code !== customerStateCode;
      let subtotal = 0, totalCgst = 0, totalSgst = 0, totalIgst = 0;
      const resolvedItems = [];
      for (const item of items) {
        let hsnCode = item.hsnCode || "";
        let gstPercent = item.gstPercent || 0;
        if (item.productId) {
          const { rows } = await client.query(
            "SELECT hsn_code, gst_percent, name FROM products WHERE id = $1 AND business_id = $2",
            [item.productId, businessId]
          );
          if (rows.length > 0) {
            hsnCode = hsnCode || rows[0].hsn_code || "";
            gstPercent = gstPercent || parseFloat(rows[0].gst_percent) || 0;
          }
        }
        const lineSubtotal = item.quantity * item.unitPrice;
        const discPortion = lineSubtotal * ((item.discountPercent || 0) / 100);
        const taxableAmount = parseFloat((lineSubtotal - discPortion).toFixed(2));
        const gst = this.calculateGstSplit(taxableAmount, gstPercent, isInterState);
        subtotal += taxableAmount;
        totalCgst += gst.cgst;
        totalSgst += gst.sgst;
        totalIgst += gst.igst;
        resolvedItems.push({
          productId: item.productId || null,
          description: item.description || "",
          hsnCode,
          quantity: item.quantity,
          unitPrice: item.unitPrice,
          discountPercent: item.discountPercent || 0,
          taxableAmount,
          gstPercent,
          cgst: gst.cgst,
          sgst: gst.sgst,
          igst: gst.igst,
          total: parseFloat((taxableAmount + gst.cgst + gst.sgst + gst.igst).toFixed(2))
        });
      }
      const totalGst = parseFloat((totalCgst + totalSgst + totalIgst).toFixed(2));
      const grandTotal = parseFloat((subtotal - (discountAmount || 0) + totalGst).toFixed(2));
      const invoiceNumber = await this.generateInvoiceNumber(businessId, client);
      const { rows: invRows } = await client.query(
        `INSERT INTO invoices (business_id, sale_id, customer_id, invoice_number, due_date, supply_type, place_of_supply,
           subtotal, discount_amount, cgst_amount, sgst_amount, igst_amount, total_gst, grand_total, notes)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15) RETURNING *`,
        [
          businessId,
          saleId || null,
          customerId || null,
          invoiceNumber,
          dueDate || null,
          supplyType,
          customerStateCode || biz.state_code || null,
          subtotal,
          discountAmount || 0,
          totalCgst,
          totalSgst,
          totalIgst,
          totalGst,
          grandTotal,
          notes || null
        ]
      );
      const invoice = invRows[0];
      for (const item of resolvedItems) {
        await client.query(
          `INSERT INTO invoice_items (invoice_id, product_id, description, hsn_code, quantity, unit_price,
             discount_percent, taxable_amount, gst_percent, cgst_amount, sgst_amount, igst_amount, total)
           VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13)`,
          [
            invoice.id,
            item.productId,
            item.description,
            item.hsnCode,
            item.quantity,
            item.unitPrice,
            item.discountPercent,
            item.taxableAmount,
            item.gstPercent,
            item.cgst,
            item.sgst,
            item.igst,
            item.total
          ]
        );
      }
      await client.query("COMMIT");
      return { ...invoice, items: resolvedItems };
    } catch (err) {
      await client.query("ROLLBACK");
      throw err;
    } finally {
      client.release();
    }
  }
  async getInvoices(businessId, status, limit = 50, offset = 0) {
    let query = `SELECT i.*, c.name as customer_name, c.gstin as customer_gstin 
                 FROM invoices i LEFT JOIN customers c ON i.customer_id = c.id
                 WHERE i.business_id = $1`;
    const params = [businessId];
    let idx = 2;
    if (status) {
      query += ` AND i.status = $${idx}`;
      params.push(status);
      idx++;
    }
    query += ` ORDER BY i.created_at DESC LIMIT $${idx} OFFSET $${idx + 1}`;
    params.push(limit, offset);
    const { rows } = await this.pool.query(query, params);
    return rows;
  }
  async getInvoiceById(id, businessId) {
    const { rows: invRows } = await this.pool.query(
      `SELECT i.*, c.name as customer_name, c.phone as customer_phone, c.gstin as customer_gstin,
              c.address as customer_address, c.state_code as customer_state_code,
              b.name as business_name, b.gstin as business_gstin, b.state_code as business_state_code,
              b.address as business_address, b.phone as business_phone, b.email as business_email
       FROM invoices i 
       LEFT JOIN customers c ON i.customer_id = c.id
       LEFT JOIN businesses b ON i.business_id = b.id
       WHERE i.id = $1 AND i.business_id = $2`,
      [id, businessId]
    );
    if (invRows.length === 0) return null;
    const { rows: itemRows } = await this.pool.query(
      `SELECT ii.*, p.name as product_name, p.barcode 
       FROM invoice_items ii LEFT JOIN products p ON ii.product_id = p.id
       WHERE ii.invoice_id = $1 ORDER BY ii.id`,
      [id]
    );
    return { ...invRows[0], items: itemRows };
  }
  async generateFromSale(saleId, businessId) {
    const { rows: saleRows } = await this.pool.query(
      "SELECT * FROM sales WHERE id = $1 AND business_id = $2",
      [saleId, businessId]
    );
    if (saleRows.length === 0) throw new Error("Sale not found");
    const sale = saleRows[0];
    const { rows: saleItems } = await this.pool.query(
      `SELECT si.*, p.name, p.hsn_code, p.gst_percent 
       FROM sale_items si JOIN products p ON si.product_id = p.id 
       WHERE si.sale_id = $1`,
      [saleId]
    );
    const data = {
      saleId: sale.id,
      customerId: sale.customer_id,
      items: saleItems.map((si) => ({
        productId: si.product_id,
        description: si.name,
        hsnCode: si.hsn_code || "",
        quantity: parseFloat(si.quantity),
        unitPrice: parseFloat(si.unit_price),
        gstPercent: parseFloat(si.gst_percent) || 0,
        discountPercent: 0
      })),
      discountAmount: parseFloat(sale.discount_amount) || 0
    };
    return this.createInvoice(businessId, data);
  }
};

// src/postgres/PgExpenseRepository.ts
var PgExpenseRepository = class {
  constructor(pool, logger) {
    this.pool = pool;
    this.logger = logger;
  }
  async getCategories(businessId) {
    const { rows } = await this.pool.query(
      `SELECT * FROM expense_categories WHERE business_id = $1 ORDER BY is_default DESC, name ASC`,
      [businessId]
    );
    return rows;
  }
  async createCategory(businessId, data) {
    const { name, icon, color } = data;
    try {
      const { rows } = await this.pool.query(
        `INSERT INTO expense_categories (business_id, name, icon, color) VALUES ($1,$2,$3,$4) RETURNING *`,
        [businessId, name, icon || "credit-card", color || "#6366f1"]
      );
      return rows[0];
    } catch (e) {
      if (e.code === "23505") throw new Error("Category already exists");
      throw e;
    }
  }
  async createExpense(businessId, userId, data) {
    const { categoryId, amount, description, paymentMethod, reference, expenseDate } = data;
    const { rows } = await this.pool.query(
      `INSERT INTO expenses (business_id, category_id, amount, description, payment_method, reference, expense_date, created_by)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8) RETURNING *`,
      [
        businessId,
        categoryId || null,
        amount,
        description || null,
        paymentMethod,
        reference || null,
        expenseDate || (/* @__PURE__ */ new Date()).toISOString(),
        userId
      ]
    );
    return rows[0];
  }
  async getExpenses(businessId, query) {
    const { startDate, endDate, categoryId, limit = 50, offset = 0 } = query;
    let sql3 = `SELECT e.*, ec.name as category_name, ec.icon as category_icon, ec.color as category_color
               FROM expenses e LEFT JOIN expense_categories ec ON e.category_id = ec.id
               WHERE e.business_id = $1`;
    const params = [businessId];
    let idx = 2;
    if (startDate) {
      sql3 += ` AND e.expense_date >= $${idx}`;
      params.push(startDate);
      idx++;
    }
    if (endDate) {
      sql3 += ` AND e.expense_date <= $${idx}`;
      params.push(endDate);
      idx++;
    }
    if (categoryId) {
      sql3 += ` AND e.category_id = $${idx}`;
      params.push(categoryId);
      idx++;
    }
    sql3 += ` ORDER BY e.expense_date DESC LIMIT $${idx} OFFSET $${idx + 1}`;
    params.push(limit, offset);
    const { rows } = await this.pool.query(sql3, params);
    return rows;
  }
  async getExpenseSummary(businessId, period = "30d") {
    let startDate;
    const now = /* @__PURE__ */ new Date();
    switch (period) {
      case "today":
        startDate = new Date(now.setHours(0, 0, 0, 0)).toISOString();
        break;
      case "7d":
        startDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1e3).toISOString();
        break;
      case "30d":
        startDate = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1e3).toISOString();
        break;
      case "90d":
        startDate = new Date(now.getTime() - 90 * 24 * 60 * 60 * 1e3).toISOString();
        break;
      default:
        startDate = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1e3).toISOString();
    }
    const { rows: totalRows } = await this.pool.query(
      `SELECT COALESCE(SUM(amount), 0) as total, COUNT(*) as count FROM expenses WHERE business_id = $1 AND expense_date >= $2`,
      [businessId, startDate]
    );
    const { rows: byCategory } = await this.pool.query(
      `SELECT ec.name, ec.icon, ec.color, COALESCE(SUM(e.amount), 0) as total, COUNT(e.id) as count
       FROM expense_categories ec
       LEFT JOIN expenses e ON ec.id = e.category_id AND e.expense_date >= $2
       WHERE ec.business_id = $1
       GROUP BY ec.id, ec.name, ec.icon, ec.color
       ORDER BY total DESC`,
      [businessId, startDate]
    );
    const { rows: byPayment } = await this.pool.query(
      `SELECT payment_method, SUM(amount) as total, COUNT(*) as count
       FROM expenses WHERE business_id = $1 AND expense_date >= $2
       GROUP BY payment_method ORDER BY total DESC`,
      [businessId, startDate]
    );
    const { rows: trend } = await this.pool.query(
      `SELECT DATE(expense_date) as date, SUM(amount) as total
       FROM expenses WHERE business_id = $1 AND expense_date >= $2
       GROUP BY DATE(expense_date) ORDER BY date ASC`,
      [businessId, startDate]
    );
    return {
      total: parseFloat(totalRows[0].total),
      count: parseInt(totalRows[0].count),
      byCategory: byCategory.map((r) => ({ name: r.name, icon: r.icon, color: r.color, total: parseFloat(r.total), count: parseInt(r.count) })),
      byPayment: byPayment.map((r) => ({ method: r.payment_method, total: parseFloat(r.total), count: parseInt(r.count) })),
      trend: trend.map((r) => ({ date: r.date, total: parseFloat(r.total) }))
    };
  }
  async deleteExpense(id, businessId) {
    const { rowCount } = await this.pool.query(
      `DELETE FROM expenses WHERE id = $1 AND business_id = $2`,
      [id, businessId]
    );
    return rowCount > 0;
  }
};

// src/postgres/PgUnitRepository.ts
var import_database6 = require("@app/database");
var PgUnitRepository = class {
  async create(businessId, data) {
    const [result] = await import_database6.db.insert(import_database6.units).values({
      id: crypto.randomUUID(),
      tenantId: String(businessId),
      businessId: String(businessId),
      name: data.name,
      abbreviation: data.abbreviation,
      precision: data.precision,
      isActive: data.isActive ?? true
    }).returning();
    return result;
  }
  async update(id, businessId, data) {
    const [result] = await import_database6.db.update(import_database6.units).set({
      name: data.name,
      abbreviation: data.abbreviation,
      precision: data.precision,
      isActive: data.isActive,
      updatedAt: /* @__PURE__ */ new Date()
    }).where((0, import_database6.and)((0, import_database6.eq)(import_database6.units.id, String(id)), (0, import_database6.eq)(import_database6.units.businessId, String(businessId)))).returning();
    if (!result) throw new Error("Unit not found");
    return result;
  }
  async findById(id, businessId) {
    const [result] = await import_database6.db.select().from(import_database6.units).where((0, import_database6.and)((0, import_database6.eq)(import_database6.units.id, String(id)), (0, import_database6.eq)(import_database6.units.businessId, String(businessId))));
    if (!result) throw new Error("Unit not found");
    return result;
  }
  async findAll(businessId, search) {
    let conditions = [(0, import_database6.eq)(import_database6.units.businessId, String(businessId))];
    if (search) {
      conditions.push((0, import_database6.ilike)(import_database6.units.name, `%${search}%`));
    }
    return import_database6.db.select().from(import_database6.units).where((0, import_database6.and)(...conditions)).orderBy(import_database6.units.name);
  }
  async archive(id, businessId) {
    await import_database6.db.update(import_database6.units).set({ isActive: false, updatedAt: /* @__PURE__ */ new Date() }).where((0, import_database6.and)((0, import_database6.eq)(import_database6.units.id, String(id)), (0, import_database6.eq)(import_database6.units.businessId, String(businessId))));
  }
};

// src/postgres/PgCategoryRepository.ts
var import_database7 = require("@app/database");
var import_database8 = require("@app/database");
var PgCategoryRepository = class {
  async create(businessId, data) {
    const [category] = await import_database7.db.insert(import_database8.categories).values({
      id: crypto.randomUUID(),
      tenantId: String(businessId),
      businessId: String(businessId),
      name: data.name,
      description: data.description,
      isActive: data.isActive ?? true
    }).returning();
    return category;
  }
  async update(id, businessId, data) {
    const [category] = await import_database7.db.update(import_database8.categories).set({
      name: data.name,
      description: data.description,
      isActive: data.isActive,
      updatedAt: /* @__PURE__ */ new Date()
    }).where((0, import_database7.and)((0, import_database7.eq)(import_database8.categories.id, String(id)), (0, import_database7.eq)(import_database8.categories.businessId, String(businessId)))).returning();
    return category;
  }
  async findById(id, businessId) {
    const [category] = await import_database7.db.select().from(import_database8.categories).where((0, import_database7.and)((0, import_database7.eq)(import_database8.categories.id, String(id)), (0, import_database7.eq)(import_database8.categories.businessId, String(businessId))));
    return category || null;
  }
  async findAll(businessId, search) {
    let query = import_database7.db.select().from(import_database8.categories).where((0, import_database7.eq)(import_database8.categories.businessId, String(businessId)));
    if (search) {
      query = import_database7.db.select().from(import_database8.categories).where(
        (0, import_database7.and)((0, import_database7.eq)(import_database8.categories.businessId, String(businessId)), (0, import_database7.ilike)(import_database8.categories.name, `%${search}%`))
      );
    }
    return await query;
  }
  async archive(id, businessId) {
    await import_database7.db.update(import_database8.categories).set({ isActive: false, updatedAt: /* @__PURE__ */ new Date() }).where((0, import_database7.and)((0, import_database7.eq)(import_database8.categories.id, String(id)), (0, import_database7.eq)(import_database8.categories.businessId, String(businessId))));
  }
};

// src/postgres/PgBrandRepository.ts
var import_database9 = require("@app/database");
var PgBrandRepository = class {
  async create(businessId, data) {
    const [result] = await import_database9.db.insert(import_database9.brands).values({
      id: crypto.randomUUID(),
      tenantId: String(businessId),
      businessId: String(businessId),
      name: data.name,
      description: data.description,
      isActive: data.isActive ?? true
    }).returning();
    return result;
  }
  async update(id, businessId, data) {
    const [result] = await import_database9.db.update(import_database9.brands).set({
      name: data.name,
      description: data.description,
      isActive: data.isActive,
      updatedAt: /* @__PURE__ */ new Date()
    }).where((0, import_database9.and)((0, import_database9.eq)(import_database9.brands.id, String(id)), (0, import_database9.eq)(import_database9.brands.businessId, String(businessId)))).returning();
    return result;
  }
  async findById(id, businessId) {
    const [result] = await import_database9.db.select().from(import_database9.brands).where((0, import_database9.and)((0, import_database9.eq)(import_database9.brands.id, String(id)), (0, import_database9.eq)(import_database9.brands.businessId, String(businessId))));
    return result || null;
  }
  async findAll(businessId, search) {
    let query = import_database9.db.select().from(import_database9.brands).where((0, import_database9.eq)(import_database9.brands.businessId, String(businessId)));
    if (search) {
      query = import_database9.db.select().from(import_database9.brands).where(
        (0, import_database9.and)((0, import_database9.eq)(import_database9.brands.businessId, String(businessId)), (0, import_database9.ilike)(import_database9.brands.name, `%${search}%`))
      );
    }
    return await query;
  }
  async archive(id, businessId) {
    await import_database9.db.update(import_database9.brands).set({ isActive: false, updatedAt: /* @__PURE__ */ new Date() }).where((0, import_database9.and)((0, import_database9.eq)(import_database9.brands.id, String(id)), (0, import_database9.eq)(import_database9.brands.businessId, String(businessId))));
  }
};

// src/postgres/PgTaxRateRepository.ts
var import_database10 = require("@app/database");
var PgTaxRateRepository = class {
  async create(businessId, data) {
    const [result] = await import_database10.db.insert(import_database10.tax_rates).values({
      id: crypto.randomUUID(),
      tenantId: String(businessId),
      businessId: String(businessId),
      name: data.name,
      rate: String(data.rate),
      type: data.type ?? "percentage",
      isActive: data.isActive ?? true
    }).returning();
    return result;
  }
  async update(id, businessId, data) {
    const [result] = await import_database10.db.update(import_database10.tax_rates).set({
      name: data.name,
      rate: String(data.rate),
      type: data.type,
      isActive: data.isActive,
      updatedAt: /* @__PURE__ */ new Date()
    }).where((0, import_database10.and)((0, import_database10.eq)(import_database10.tax_rates.id, String(id)), (0, import_database10.eq)(import_database10.tax_rates.businessId, String(businessId)))).returning();
    return result;
  }
  async findById(id, businessId) {
    const [result] = await import_database10.db.select().from(import_database10.tax_rates).where((0, import_database10.and)((0, import_database10.eq)(import_database10.tax_rates.id, String(id)), (0, import_database10.eq)(import_database10.tax_rates.businessId, String(businessId))));
    return result || null;
  }
  async findAll(businessId, search) {
    let query = import_database10.db.select().from(import_database10.tax_rates).where((0, import_database10.eq)(import_database10.tax_rates.businessId, String(businessId)));
    if (search) {
      query = import_database10.db.select().from(import_database10.tax_rates).where(
        (0, import_database10.and)((0, import_database10.eq)(import_database10.tax_rates.businessId, String(businessId)), (0, import_database10.ilike)(import_database10.tax_rates.name, `%${search}%`))
      );
    }
    return await query;
  }
  async archive(id, businessId) {
    await import_database10.db.update(import_database10.tax_rates).set({ isActive: false, updatedAt: /* @__PURE__ */ new Date() }).where((0, import_database10.and)((0, import_database10.eq)(import_database10.tax_rates.id, String(id)), (0, import_database10.eq)(import_database10.tax_rates.businessId, String(businessId))));
  }
};

// src/postgres/PgPriceListRepository.ts
var import_database11 = require("@app/database");
var PgPriceListRepository = class {
  async create(businessId, data) {
    const [result] = await import_database11.db.insert(import_database11.price_lists).values({
      id: crypto.randomUUID(),
      tenantId: String(businessId),
      businessId: String(businessId),
      name: data.name,
      type: data.type ?? "retail",
      isActive: data.isActive ?? true
    }).returning();
    return result;
  }
  async update(id, businessId, data) {
    const [result] = await import_database11.db.update(import_database11.price_lists).set({
      name: data.name,
      type: data.type,
      isActive: data.isActive,
      updatedAt: /* @__PURE__ */ new Date()
    }).where((0, import_database11.and)((0, import_database11.eq)(import_database11.price_lists.id, String(id)), (0, import_database11.eq)(import_database11.price_lists.businessId, String(businessId)))).returning();
    return result;
  }
  async findById(id, businessId) {
    const [result] = await import_database11.db.select().from(import_database11.price_lists).where((0, import_database11.and)((0, import_database11.eq)(import_database11.price_lists.id, String(id)), (0, import_database11.eq)(import_database11.price_lists.businessId, String(businessId))));
    return result || null;
  }
  async findAll(businessId, search) {
    let query = import_database11.db.select().from(import_database11.price_lists).where((0, import_database11.eq)(import_database11.price_lists.businessId, String(businessId)));
    if (search) {
      query = import_database11.db.select().from(import_database11.price_lists).where(
        (0, import_database11.and)((0, import_database11.eq)(import_database11.price_lists.businessId, String(businessId)), (0, import_database11.ilike)(import_database11.price_lists.name, `%${search}%`))
      );
    }
    return await query;
  }
  async archive(id, businessId) {
    await import_database11.db.update(import_database11.price_lists).set({ isActive: false, updatedAt: /* @__PURE__ */ new Date() }).where((0, import_database11.and)((0, import_database11.eq)(import_database11.price_lists.id, String(id)), (0, import_database11.eq)(import_database11.price_lists.businessId, String(businessId))));
  }
};

// src/dexie/DexieRepository.ts
var import_platform2 = require("@app/platform");
var DexieFilterCompiler = class {
  static compile(expr, allowedFields) {
    const evaluate = (e, item) => {
      if (e.operator === "AND") return evaluate(e.left, item) && evaluate(e.right, item);
      if (e.operator === "OR") return evaluate(e.left, item) || evaluate(e.right, item);
      if (e.operator === "NOT") return !evaluate(e.left, item);
      if (!allowedFields.includes(e.field)) {
        throw new Error(`SecurityException: Sort or filter field ${e.field} is not indexed.`);
      }
      const itemVal = item[e.field];
      const matchVal = e.value;
      if (e.operator === "EQ") return itemVal === matchVal;
      if (e.operator === "NEQ") return itemVal !== matchVal;
      if (e.operator === "GT") return itemVal > matchVal;
      if (e.operator === "GTE") return itemVal >= matchVal;
      if (e.operator === "LT") return itemVal < matchVal;
      if (e.operator === "LTE") return itemVal <= matchVal;
      if (e.operator === "LIKE") return String(itemVal).toLowerCase().includes(String(matchVal).toLowerCase());
      if (e.operator === "IN") return Array.isArray(matchVal) && matchVal.includes(itemVal);
      return false;
    };
    return (item) => evaluate(expr, item);
  }
};
var DexieRepository = class extends RepositoryBase {
  constructor(table, metadata, mapper, eventStore, outbox) {
    super();
    this.table = table;
    this.metadata = metadata;
    this.mapper = mapper;
    this.eventStore = eventStore;
    this.outbox = outbox;
  }
  async findById(id) {
    const record = await this.table.get(id);
    if (!record || this.metadata.capabilities.softDelete && record.isDeleted) return null;
    return this.mapper.toDomain(record);
  }
  async exists(id) {
    const record = await this.table.get(id);
    return !!record && !(this.metadata.capabilities.softDelete && record.isDeleted);
  }
  async save(aggregate, expectedVersion, tx) {
    if (expectedVersion !== void 0 && this.metadata.capabilities.optimisticConcurrency) {
      const record2 = await this.table.get(aggregate.id);
      if (record2 && record2.version !== expectedVersion) {
        throw new import_platform2.ConcurrencyException(`Aggregate version mismatch. Expected ${expectedVersion}, got ${record2.version}`);
      }
    }
    const record = this.mapper.toPersistence(aggregate);
    await this.table.put(record);
    if (this.eventStore && this.outbox) {
      const events = aggregate.getDomainEvents();
      if (events.length > 0) {
        const storedEvents = events.map((e) => ({
          id: e.id,
          tenantId: e.tenantId || aggregate.tenantId?.() || "global",
          aggregateId: e.aggregateId,
          aggregateType: this.metadata.aggregateName,
          version: aggregate.version,
          eventType: e.type,
          payload: e.payload,
          metadata: e.metadata || {},
          occurredAt: e.occurredAt?.getTime() || Date.now()
        }));
        await this.eventStore.appendEvents(aggregate.id, aggregate.version - events.length, storedEvents, tx);
        await this.outbox.appendMessages(events.map((e) => ({
          id: e.id,
          eventId: e.id,
          eventType: e.type,
          aggregateId: e.aggregateId,
          payload: e.payload,
          metadata: e.metadata || {},
          state: "PENDING",
          retryCount: 0,
          createdAt: Date.now()
        })), tx);
        aggregate.clearDomainEvents();
      }
    }
  }
  async delete(id, tx) {
    if (this.metadata.capabilities.softDelete) {
      const record = await this.table.get(id);
      if (record) {
        record.isDeleted = true;
        record.updatedAt = Date.now();
        await this.table.put(record);
      }
    } else {
      await this.table.delete(id);
    }
  }
  async findMatching(specification, sort, page) {
    const filterFn = DexieFilterCompiler.compile(specification.toExpression(), this.metadata.indexes);
    let collection = this.table.filter((item) => {
      const softCheck = this.metadata.capabilities.softDelete ? !item.isDeleted : true;
      return softCheck && filterFn(item);
    });
    let records = await collection.toArray();
    if (sort && sort.length > 0) {
      for (const s of sort) {
        if (!this.metadata.indexes.includes(s.field)) {
          throw new Error(`SecurityException: Sort field ${s.field} is not indexed.`);
        }
      }
      records.sort((a, b) => {
        for (const s of sort) {
          if (a[s.field] < b[s.field]) return s.direction === "ASC" ? -1 : 1;
          if (a[s.field] > b[s.field]) return s.direction === "ASC" ? 1 : -1;
        }
        return 0;
      });
    }
    if (page) {
      if (page.offset !== void 0) {
        records = records.slice(page.offset);
      }
      if (page.limit !== void 0) {
        records = records.slice(0, page.limit);
      }
    }
    return records.map((r) => this.mapper.toDomain(r));
  }
  async *stream(specification, sort) {
    const records = await this.findMatching(specification, sort);
    for (const record of records) {
      yield record;
    }
  }
  async count(specification) {
    const filterFn = DexieFilterCompiler.compile(specification.toExpression(), this.metadata.indexes);
    return this.table.filter((item) => {
      const softCheck = this.metadata.capabilities.softDelete ? !item.isDeleted : true;
      return softCheck && filterFn(item);
    }).count();
  }
};
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  DexieRepository,
  PgBrandRepository,
  PgCategoryRepository,
  PgCustomerRepository,
  PgDashboardRepository,
  PgExpenseRepository,
  PgInventoryRepository,
  PgInvoiceRepository,
  PgPriceListRepository,
  PgProductRepository,
  PgReportRepository,
  PgReturnRepository,
  PgSaleRepository,
  PgSessionRepository,
  PgSettingsRepository,
  PgSupplierRepository,
  PgSyncRepository,
  PgTaxRateRepository,
  PgTeamRepository,
  PgUnitRepository,
  PgUserRepository,
  PostgresRepository
});
