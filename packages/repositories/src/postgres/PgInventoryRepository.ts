import { DbPool } from '../types';

export class PgInventoryRepository {
  constructor(private pool: DbPool) {}

  async getLocations(businessId: number) {
    const { rows } = await this.pool.query(
      'SELECT * FROM locations WHERE business_id = $1 ORDER BY id ASC', [businessId]
    );
    return rows;
  }

  async createMove(data: {
    businessId: number; userId: number; productId: number; qty: number;
    sourceLocationId: number; destLocationId: number; reference?: string;
  }) {
    const client = await this.pool.connect();
    try {
      await client.query('BEGIN');

      const { rows: productRows } = await client.query(
        'SELECT id, stock, name FROM products WHERE id = $1 AND business_id = $2',
        [data.productId, data.businessId]
      );
      if (productRows.length === 0) throw new Error('Product not found.');
      const product = productRows[0];

      const { rows: locRows } = await client.query(
        'SELECT id, type FROM locations WHERE id IN ($1, $2) AND business_id = $3',
        [data.sourceLocationId, data.destLocationId, data.businessId]
      );
      if (locRows.length !== 2) throw new Error('Invalid Source or Destination Location.');

      const sourceLoc = locRows.find((l: any) => l.id === Number(data.sourceLocationId));
      const destLoc = locRows.find((l: any) => l.id === Number(data.destLocationId));

      let stockChange = 0;
      if (sourceLoc.type === 'INTERNAL' && destLoc.type !== 'INTERNAL') {
        stockChange = -data.qty;
      } else if (destLoc.type === 'INTERNAL' && sourceLoc.type !== 'INTERNAL') {
        stockChange = data.qty;
      }

      if (stockChange !== 0) {
        const newStock = product.stock + stockChange;
        if (newStock < 0) {
          throw new Error(`Insufficient stock for move. Available: ${product.stock}`);
        }
        await client.query(
          'UPDATE products SET stock = $1, updated_at = NOW() WHERE id = $2',
          [newStock, data.productId]
        );
      }

      const { rows: moveRows } = await client.query(
        `INSERT INTO stock_moves (business_id, product_id, qty, source_location_id, dest_location_id, reference, user_id)
         VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING *`,
        [data.businessId, data.productId, data.qty, data.sourceLocationId, data.destLocationId, data.reference || 'Manual Move', data.userId]
      );

      await client.query('COMMIT');
      return moveRows[0];
    } catch (err) {
      await client.query('ROLLBACK');
      throw err;
    } finally {
      client.release();
    }
  }

  async getMoves(businessId: number, productId?: number | null, options: { limit?: number; offset?: number } = {}) {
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
    const params: any[] = [businessId];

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

  async adjustStock(businessId: number, userId: number, data: { productId: number; change: number; reason?: string }) {
    const { rows: locRows } = await this.pool.query(
      'SELECT id, type FROM locations WHERE business_id = $1', [businessId]
    );
    const internal = locRows.find((l: any) => l.type === 'INTERNAL');
    const loss = locRows.find((l: any) => l.type === 'LOSS');
    const supplier = locRows.find((l: any) => l.type === 'SUPPLIER');

    const qty = Math.abs(data.change);
    let sourceLocationId: number, destLocationId: number;

    if (data.change > 0) {
      sourceLocationId = supplier.id;
      destLocationId = internal.id;
    } else {
      sourceLocationId = internal.id;
      destLocationId = loss.id;
    }

    return await this.createMove({
      businessId, userId, productId: data.productId, qty,
      sourceLocationId, destLocationId, reference: data.reason,
    });
  }

  /**
   * Direct stock adjustment — used by event handlers.
   * Updates product stock and inserts an inventory_log entry.
   * Does NOT create a full stock_move (no location routing).
   */
  async adjustStockDirect(businessId: number, productId: number, change: number, reason: string): Promise<void> {
    const client = await this.pool.connect();
    try {
      await client.query('BEGIN');
      await client.query(
        'UPDATE products SET stock = stock + $1, updated_at = NOW() WHERE id = $2 AND business_id = $3',
        [change, productId, businessId]
      );
      await client.query(
        'INSERT INTO inventory_logs (product_id, business_id, change, reason) VALUES ($1, $2, $3, $4)',
        [productId, businessId, change, reason]
      );
      await client.query('COMMIT');
    } catch (err) {
      await client.query('ROLLBACK');
      throw err;
    } finally {
      client.release();
    }
  }
}
