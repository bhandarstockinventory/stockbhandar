/**
 * InventoryService — Application Service
 *
 * Orchestrates domain entities and repositories.
 * This is the first Application Service in the platform.
 *
 * Pattern:
 *   Controller → Service → Entity (validates) → Repository (persists)
 *
 * Adheres to: ADR-009 (Layered Architecture)
 */

import { Product, ProductData } from '../domain/Product';
import { StockMove, Location } from '../domain/StockMove';

/**
 * Minimal repository interfaces — only the methods this service needs.
 * These are NOT the full repository interfaces. They allow the service
 * to remain decoupled from the Postgres-specific implementations.
 */
export interface IProductRepoForInventory {
  findById(id: number, businessId: number): Promise<any | null>;
}

export interface IInventoryRepoForService {
  getLocations(businessId: number): Promise<any[]>;
  createMove(data: {
    businessId: number;
    userId: number;
    productId: number;
    qty: number;
    sourceLocationId: number;
    destLocationId: number;
    reference?: string;
  }): Promise<any>;
}

export class InventoryService {
  constructor(
    private productRepo: IProductRepoForInventory,
    private inventoryRepo: IInventoryRepoForService,
  ) {}

  /**
   * Adjust stock by a positive or negative amount.
   * Positive → creates SUPPLIER → INTERNAL move
   * Negative → creates INTERNAL → LOSS move
   *
   * Uses domain entities for validation before persisting.
   */
  async adjustStock(
    businessId: number,
    userId: number,
    data: { productId: number; change: number; reason?: string },
  ) {
    // 1. Load product from repository
    const raw = await this.productRepo.findById(data.productId, businessId);
    if (!raw) throw new Error('Product not found');

    // 2. Hydrate domain entity
    const product = this.hydrateProduct(raw);

    // 3. Load locations to determine source/dest
    const locations = await this.inventoryRepo.getLocations(businessId);
    const internal = locations.find((l: any) => l.type === 'INTERNAL');
    const loss = locations.find((l: any) => l.type === 'LOSS');
    const supplier = locations.find((l: any) => l.type === 'SUPPLIER');

    if (!internal || !loss || !supplier) {
      throw new Error('Required locations (INTERNAL, LOSS, SUPPLIER) not configured for this business');
    }

    const qty = Math.abs(data.change);
    let source: Location;
    let dest: Location;

    if (data.change > 0) {
      source = { id: supplier.id, type: 'SUPPLIER', name: supplier.name };
      dest = { id: internal.id, type: 'INTERNAL', name: internal.name };
    } else if (data.change < 0) {
      source = { id: internal.id, type: 'INTERNAL', name: internal.name };
      dest = { id: loss.id, type: 'LOSS', name: loss.name };
    } else {
      throw new Error('Change cannot be zero');
    }

    // 4. Create StockMove entity (validates invariants)
    const move = new StockMove({
      productId: product.id,
      businessId,
      qty,
      source,
      dest,
      reference: data.reason,
      userId,
    });

    // 5. Validate stock impact using Product entity
    if (move.isOutbound) {
      if (!product.canFulfill(qty)) {
        throw new Error(
          `Insufficient stock for "${product.name}". Available: ${product.stock}, Requested: ${qty}`
        );
      }
    }

    // 6. Delegate persistence to repository
    return await this.inventoryRepo.createMove({
      businessId,
      userId,
      productId: move.productId,
      qty: move.qty,
      sourceLocationId: move.source.id,
      destLocationId: move.dest.id,
      reference: move.reference,
    });
  }

  /**
   * Create a stock move between two specific locations.
   * Validates using domain entities before persisting.
   */
  async createMove(
    businessId: number,
    userId: number,
    data: {
      productId: number;
      qty: number;
      sourceLocationId: number;
      destLocationId: number;
      reference?: string;
    },
  ) {
    // 1. Load product
    const raw = await this.productRepo.findById(data.productId, businessId);
    if (!raw) throw new Error('Product not found');

    const product = this.hydrateProduct(raw);

    // 2. Load and validate locations
    const locations = await this.inventoryRepo.getLocations(businessId);
    const sourceLoc = locations.find((l: any) => l.id === Number(data.sourceLocationId));
    const destLoc = locations.find((l: any) => l.id === Number(data.destLocationId));

    if (!sourceLoc || !destLoc) {
      throw new Error('Invalid source or destination location');
    }

    const source: Location = { id: sourceLoc.id, type: sourceLoc.type, name: sourceLoc.name };
    const dest: Location = { id: destLoc.id, type: destLoc.type, name: destLoc.name };

    // 3. Create StockMove entity (validates invariants)
    const move = new StockMove({
      productId: product.id,
      businessId,
      qty: data.qty,
      source,
      dest,
      reference: data.reference,
      userId,
    });

    // 4. Validate stock impact
    if (move.isOutbound && !product.canFulfill(move.qty)) {
      throw new Error(
        `Insufficient stock for move. Available: ${product.stock}`
      );
    }

    // 5. Persist
    return await this.inventoryRepo.createMove({
      businessId,
      userId,
      productId: move.productId,
      qty: move.qty,
      sourceLocationId: move.source.id,
      destLocationId: move.dest.id,
      reference: move.reference,
    });
  }

  // ─── Private Helpers ────────────────────────────────────────────

  private hydrateProduct(raw: any): Product {
    return new Product({
      id: raw.id,
      businessId: raw.business_id,
      name: raw.name,
      price: parseFloat(raw.price),
      costPrice: parseFloat(raw.cost_price || '0'),
      gstPercent: parseFloat(raw.gst_percent || '0'),
      stock: parseInt(raw.stock, 10),
      lowStockThreshold: parseInt(raw.low_stock_threshold || '10', 10),
      trackInventory: raw.track_inventory !== false,
      status: raw.status || 'active',
      category: raw.category || 'General',
      productType: raw.product_type || 'goods',
      unit: raw.unit || 'pcs',
      allowFractions: raw.allow_fractions || false,
      sku: raw.sku,
      barcode: raw.barcode,
      hsnCode: raw.hsn_code,
      description: raw.description,
      weight: parseFloat(raw.weight || '0'),
      volume: parseFloat(raw.volume || '0'),
    });
  }
}
