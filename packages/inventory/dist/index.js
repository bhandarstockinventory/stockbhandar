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
  InventoryService: () => InventoryService,
  Product: () => Product,
  StockMove: () => StockMove
});
module.exports = __toCommonJS(index_exports);

// src/domain/Product.ts
var Product = class {
  constructor(data) {
    this.id = data.id;
    this.businessId = data.businessId;
    this.name = data.name;
    this.price = data.price;
    this.costPrice = data.costPrice;
    this.gstPercent = data.gstPercent;
    this.stock = data.stock;
    this.lowStockThreshold = data.lowStockThreshold;
    this.trackInventory = data.trackInventory;
    this.status = data.status;
    this.category = data.category;
    this.productType = data.productType;
    this.unit = data.unit;
    this.allowFractions = data.allowFractions;
    this.sku = data.sku ?? null;
    this.barcode = data.barcode ?? null;
    this.hsnCode = data.hsnCode ?? null;
    this.description = data.description ?? null;
    this.weight = data.weight ?? 0;
    this.volume = data.volume ?? 0;
  }
  // ─── Business Rules ───────────────────────────────────────────────
  /** Product has stock at or below its configured threshold */
  get isLowStock() {
    return this.trackInventory && this.stock > 0 && this.stock <= this.lowStockThreshold;
  }
  /** Product has zero or negative stock */
  get isOutOfStock() {
    return this.trackInventory && this.stock <= 0;
  }
  /** Gross margin percentage — returns 100 if cost is zero */
  get grossMargin() {
    if (this.price === 0) return 0;
    if (this.costPrice === 0) return 100;
    return (this.price - this.costPrice) / this.price * 100;
  }
  /** GST amount for a single unit at current price */
  get unitGst() {
    return this.price * (this.gstPercent / 100);
  }
  /** Price including GST for a single unit */
  get priceWithGst() {
    return this.price + this.unitGst;
  }
  /** Whether this product is a service (not a physical good) */
  get isService() {
    return this.productType === "service";
  }
  /**
   * Can the requested quantity be fulfilled from current stock?
   * Services and non-tracked products always return true.
   */
  canFulfill(quantity) {
    if (this.isService) return true;
    if (!this.trackInventory) return true;
    return this.stock >= quantity;
  }
  /**
   * Deduct stock after a sale or outbound move.
   * @throws Error if insufficient stock.
   */
  deductStock(quantity) {
    if (quantity <= 0) throw new Error("Deduction quantity must be positive");
    if (!this.canFulfill(quantity)) {
      throw new Error(
        `Insufficient stock for "${this.name}". Available: ${this.stock}, Requested: ${quantity}`
      );
    }
    this.stock -= quantity;
  }
  /**
   * Add stock after a purchase or inbound move.
   */
  addStock(quantity) {
    if (quantity <= 0) throw new Error("Addition quantity must be positive");
    this.stock += quantity;
  }
};

// src/domain/StockMove.ts
var StockMove = class {
  constructor(data) {
    if (data.qty <= 0) {
      throw new Error("Move quantity must be positive");
    }
    if (data.source.id === data.dest.id) {
      throw new Error("Source and destination cannot be the same");
    }
    this.productId = data.productId;
    this.businessId = data.businessId;
    this.qty = data.qty;
    this.source = data.source;
    this.dest = data.dest;
    this.reference = data.reference || "Manual Move";
    this.userId = data.userId;
  }
  // ─── Derived Business Rules ─────────────────────────────────────
  /**
   * How this move affects the product's stock count:
   *  - Positive: stock increases (inbound to INTERNAL)
   *  - Negative: stock decreases (outbound from INTERNAL)
   *  - Zero: internal-to-internal transfer (no net change)
   */
  get stockImpact() {
    const fromInternal = this.source.type === "INTERNAL";
    const toInternal = this.dest.type === "INTERNAL";
    if (fromInternal && !toInternal) return -this.qty;
    if (!fromInternal && toInternal) return this.qty;
    return 0;
  }
  /** Whether this move reduces stock (outbound) */
  get isOutbound() {
    return this.stockImpact < 0;
  }
  /** Whether this move increases stock (inbound) */
  get isInbound() {
    return this.stockImpact > 0;
  }
  /** Whether this is a pure transfer with no stock impact */
  get isTransfer() {
    return this.stockImpact === 0;
  }
};

// src/services/InventoryService.ts
var InventoryService = class {
  constructor(productRepo, inventoryRepo) {
    this.productRepo = productRepo;
    this.inventoryRepo = inventoryRepo;
  }
  /**
   * Adjust stock by a positive or negative amount.
   * Positive → creates SUPPLIER → INTERNAL move
   * Negative → creates INTERNAL → LOSS move
   *
   * Uses domain entities for validation before persisting.
   */
  async adjustStock(businessId, userId, data) {
    const raw = await this.productRepo.findById(data.productId, businessId);
    if (!raw) throw new Error("Product not found");
    const product = this.hydrateProduct(raw);
    const locations = await this.inventoryRepo.getLocations(businessId);
    const internal = locations.find((l) => l.type === "INTERNAL");
    const loss = locations.find((l) => l.type === "LOSS");
    const supplier = locations.find((l) => l.type === "SUPPLIER");
    if (!internal || !loss || !supplier) {
      throw new Error("Required locations (INTERNAL, LOSS, SUPPLIER) not configured for this business");
    }
    const qty = Math.abs(data.change);
    let source;
    let dest;
    if (data.change > 0) {
      source = { id: supplier.id, type: "SUPPLIER", name: supplier.name };
      dest = { id: internal.id, type: "INTERNAL", name: internal.name };
    } else if (data.change < 0) {
      source = { id: internal.id, type: "INTERNAL", name: internal.name };
      dest = { id: loss.id, type: "LOSS", name: loss.name };
    } else {
      throw new Error("Change cannot be zero");
    }
    const move = new StockMove({
      productId: product.id,
      businessId,
      qty,
      source,
      dest,
      reference: data.reason,
      userId
    });
    if (move.isOutbound) {
      if (!product.canFulfill(qty)) {
        throw new Error(
          `Insufficient stock for "${product.name}". Available: ${product.stock}, Requested: ${qty}`
        );
      }
    }
    return await this.inventoryRepo.createMove({
      businessId,
      userId,
      productId: move.productId,
      qty: move.qty,
      sourceLocationId: move.source.id,
      destLocationId: move.dest.id,
      reference: move.reference
    });
  }
  /**
   * Create a stock move between two specific locations.
   * Validates using domain entities before persisting.
   */
  async createMove(businessId, userId, data) {
    const raw = await this.productRepo.findById(data.productId, businessId);
    if (!raw) throw new Error("Product not found");
    const product = this.hydrateProduct(raw);
    const locations = await this.inventoryRepo.getLocations(businessId);
    const sourceLoc = locations.find((l) => l.id === Number(data.sourceLocationId));
    const destLoc = locations.find((l) => l.id === Number(data.destLocationId));
    if (!sourceLoc || !destLoc) {
      throw new Error("Invalid source or destination location");
    }
    const source = { id: sourceLoc.id, type: sourceLoc.type, name: sourceLoc.name };
    const dest = { id: destLoc.id, type: destLoc.type, name: destLoc.name };
    const move = new StockMove({
      productId: product.id,
      businessId,
      qty: data.qty,
      source,
      dest,
      reference: data.reference,
      userId
    });
    if (move.isOutbound && !product.canFulfill(move.qty)) {
      throw new Error(
        `Insufficient stock for move. Available: ${product.stock}`
      );
    }
    return await this.inventoryRepo.createMove({
      businessId,
      userId,
      productId: move.productId,
      qty: move.qty,
      sourceLocationId: move.source.id,
      destLocationId: move.dest.id,
      reference: move.reference
    });
  }
  // ─── Private Helpers ────────────────────────────────────────────
  hydrateProduct(raw) {
    return new Product({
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
  InventoryService,
  Product,
  StockMove
});
