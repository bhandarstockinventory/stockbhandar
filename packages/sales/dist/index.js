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
  CheckoutService: () => CheckoutService,
  POSSession: () => POSSession,
  Sale: () => Sale,
  SaleItem: () => SaleItem
});
module.exports = __toCommonJS(index_exports);

// src/domain/SaleItem.ts
var SaleItem = class {
  constructor(data) {
    if (data.quantity <= 0) throw new Error("Quantity must be positive");
    if (data.unitPrice < 0) throw new Error("Unit price cannot be negative");
    this.productId = data.productId;
    this.productName = data.productName;
    this.quantity = data.quantity;
    this.unitPrice = data.unitPrice;
    this.gstPercent = data.gstPercent;
    this.costPrice = data.costPrice ?? 0;
  }
  // ─── Calculations ────────────────────────────────────────────
  /** Subtotal before GST: unitPrice × quantity */
  get lineTotal() {
    return this.unitPrice * this.quantity;
  }
  /** GST amount for this line */
  get lineGst() {
    return this.lineTotal * (this.gstPercent / 100);
  }
  /** Total including GST */
  get lineTotalWithGst() {
    return this.lineTotal + this.lineGst;
  }
  /** Cost for this line: costPrice × quantity */
  get lineCost() {
    return this.costPrice * this.quantity;
  }
  /** Profit for this line (before GST) */
  get lineProfit() {
    return this.lineTotal - this.lineCost;
  }
  /** Returns a plain object suitable for API response / persistence */
  toJSON() {
    return {
      productId: this.productId,
      quantity: this.quantity,
      unitPrice: this.unitPrice,
      totalPrice: this.lineTotal
    };
  }
};

// src/domain/Sale.ts
var Sale = class {
  constructor(data) {
    if (data.items.length === 0) {
      throw new Error("Sale must have at least one item");
    }
    if (data.paymentType === "Customer Account" && !data.customerId) {
      throw new Error("Customer is required for credit sales");
    }
    const subtotal = data.items.reduce((sum, item) => sum + item.lineTotal, 0);
    const discount = data.discountAmount ?? 0;
    if (discount < 0) throw new Error("Discount cannot be negative");
    if (discount > subtotal) throw new Error("Discount cannot exceed subtotal");
    this.items = data.items;
    this.discountAmount = discount;
    this.paymentType = data.paymentType || "cash";
    this.customerId = data.customerId ?? null;
  }
  // ─── Aggregated Calculations ──────────────────────────────────
  /** Sum of all line totals (before GST, before discount) */
  get subtotal() {
    return this.items.reduce((sum, item) => sum + item.lineTotal, 0);
  }
  /** Sum of all line GST amounts */
  get totalGst() {
    return this.items.reduce((sum, item) => sum + item.lineGst, 0);
  }
  /** Grand total: subtotal + GST - discount */
  get total() {
    return this.subtotal + this.totalGst - this.discountAmount;
  }
  /** Total cost of goods sold */
  get totalCost() {
    return this.items.reduce((sum, item) => sum + item.lineCost, 0);
  }
  /** Total profit (revenue - cost - discount) */
  get totalProfit() {
    return this.subtotal - this.totalCost - this.discountAmount;
  }
  /** Total number of items (sum of quantities) */
  get itemCount() {
    return this.items.reduce((sum, item) => sum + item.quantity, 0);
  }
  /** Number of unique products */
  get lineCount() {
    return this.items.length;
  }
  // ─── Status ──────────────────────────────────────────────────
  /** Sale status based on payment type */
  get status() {
    return this.paymentType === "Customer Account" ? "CREDIT" : "PAID";
  }
  /** Whether this sale is on credit */
  get isCredit() {
    return this.status === "CREDIT";
  }
  /** Whether customer's due balance should be updated */
  get affectsCustomerDue() {
    return this.isCredit && this.customerId !== null;
  }
};

// src/domain/POSSession.ts
var POSSession = class {
  constructor(data) {
    if (data.openingCash < 0) throw new Error("Opening cash cannot be negative");
    this.openingCash = data.openingCash;
    this.cashSales = data.cashSales ?? 0;
    this.cashIn = data.cashIn ?? 0;
    this.cashOut = data.cashOut ?? 0;
    this.closingCash = data.closingCash ?? null;
  }
  // ─── Calculations ────────────────────────────────────────────
  /**
   * Expected cash in the drawer.
   * Formula: opening + cash sales + manual cash-in - manual cash-out
   *
   * This is the formula from PgSessionRepository.calculateExpectedCash()
   */
  get expectedCash() {
    return this.openingCash + this.cashSales + this.cashIn - this.cashOut;
  }
  /**
   * Difference between actual closing cash and expected.
   * Positive = surplus (more cash than expected)
   * Negative = shortage (less cash than expected)
   * null = session still open
   */
  get cashDifference() {
    if (this.closingCash === null) return null;
    return this.closingCash - this.expectedCash;
  }
  /** Whether there's a shortage (cashier owes money) */
  get hasShortage() {
    const diff = this.cashDifference;
    if (diff === null) return false;
    return diff < -0.01;
  }
  /** Whether there's a surplus (extra cash) */
  get hasSurplus() {
    const diff = this.cashDifference;
    if (diff === null) return false;
    return diff > 0.01;
  }
  /** Whether the session is balanced */
  get isBalanced() {
    const diff = this.cashDifference;
    if (diff === null) return false;
    return Math.abs(diff) <= 0.01;
  }
};

// src/services/CheckoutService.ts
var import_inventory = require("@app/inventory");
var CheckoutService = class {
  constructor(productRepo, saleRepo, sessionRepo, eventBus) {
    this.productRepo = productRepo;
    this.saleRepo = saleRepo;
    this.sessionRepo = sessionRepo;
    this.eventBus = eventBus;
  }
  /**
   * Execute a checkout.
   *
   * @throws Error if no active session, product not found, insufficient stock,
   *         empty items, or credit sale without customer.
   */
  async checkout(businessId, userId, data) {
    if (!data.items || data.items.length === 0) {
      throw new Error("items array is required and must not be empty.");
    }
    if (data.paymentType === "Customer Account" && !data.customerId) {
      throw new Error("Customer selection is required when checking out on credit.");
    }
    const session = await this.sessionRepo.getActiveSession(businessId, userId);
    if (!session) {
      throw new Error("Cannot process sale: No active POS session found.");
    }
    const saleItems = [];
    for (const item of data.items) {
      const raw = await this.productRepo.findById(item.productId, businessId);
      if (!raw) {
        throw new Error(`Product ID ${item.productId} not found.`);
      }
      const product = this.hydrateProduct(raw);
      if (!product.canFulfill(item.quantity)) {
        throw new Error(
          `Insufficient stock for "${product.name}". Available: ${product.stock}`
        );
      }
      const unitPrice = item.unitPrice !== void 0 ? parseFloat(String(item.unitPrice)) : product.price;
      saleItems.push(new SaleItem({
        productId: product.id,
        productName: product.name,
        quantity: item.quantity,
        unitPrice,
        gstPercent: product.gstPercent,
        costPrice: product.costPrice
      }));
    }
    const sale = new Sale({
      items: saleItems,
      discountAmount: data.discountAmount,
      paymentType: data.paymentType,
      customerId: data.customerId
    });
    const result = await this.saleRepo.createSale({
      businessId,
      userId,
      sessionId: session.id,
      customerId: sale.customerId,
      items: sale.items.map((i) => ({
        productId: i.productId,
        quantity: i.quantity,
        unitPrice: i.unitPrice
      })),
      discountAmount: sale.discountAmount,
      paymentType: sale.paymentType
    });
    await this.eventBus.publish("SaleCompleted", {
      saleId: result.id,
      businessId,
      userId,
      items: sale.items.map((i) => ({
        productId: i.productId,
        quantity: i.quantity
      })),
      customerId: sale.customerId,
      total: sale.total,
      isCredit: sale.isCredit
    });
    return result;
  }
  // ─── Private Helpers ────────────────────────────────────────────
  hydrateProduct(raw) {
    return new import_inventory.Product({
      id: raw.id,
      businessId: raw.business_id,
      name: raw.name,
      price: parseFloat(raw.price),
      costPrice: parseFloat(raw.cost_price || "0"),
      gstPercent: parseFloat(raw.gst_percent || "0"),
      stock: parseInt(raw.stock, 10),
      lowStockThreshold: parseInt(raw.low_stock_threshold || "10", 10),
      trackInventory: raw.track_inventory !== false,
      status: raw.status || "active",
      category: raw.category || "General",
      productType: raw.product_type || "goods",
      unit: raw.unit || "pcs",
      allowFractions: raw.allow_fractions || false,
      sku: raw.sku,
      barcode: raw.barcode,
      hsnCode: raw.hsn_code,
      description: raw.description,
      weight: parseFloat(raw.weight || "0"),
      volume: parseFloat(raw.volume || "0")
    });
  }
};
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  CheckoutService,
  POSSession,
  Sale,
  SaleItem
});
