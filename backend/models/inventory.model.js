const pool = require('../config/db');

const InventoryModel = {
  // Fetch all predefined/custom locations for a business
  async getLocations(businessId) {
    const { rows } = await pool.query(
      'SELECT * FROM locations WHERE business_id = $1 ORDER BY id ASC',
      [businessId]
    );
    return rows;
  },

  // Create an Odoo-style stock move between two locations
  async createMove({ businessId, userId, productId, qty, sourceLocationId, destLocationId, reference }) {
    const client = await pool.connect();
    try {
      await client.query('BEGIN');

      // 1. Verify product
      const { rows: productRows } = await client.query(
        'SELECT id, stock, name FROM products WHERE id = $1 AND business_id = $2',
        [productId, businessId]
      );
      if (productRows.length === 0) throw new Error('Product not found.');
      const product = productRows[0];

      // 2. Fetch location types
      const { rows: locRows } = await client.query(
        'SELECT id, type FROM locations WHERE id IN ($1, $2) AND business_id = $3',
        [sourceLocationId, destLocationId, businessId]
      );
      if (locRows.length !== 2) throw new Error('Invalid Source or Destination Location.');
      
      const sourceLoc = locRows.find(l => l.id === parseInt(sourceLocationId));
      const destLoc = locRows.find(l => l.id === parseInt(destLocationId));

      // 3. Evaluate stock impact
      // Only INTERNAL locations represent physical stock on hand.
      let stockChange = 0;
      if (sourceLoc.type === 'INTERNAL' && destLoc.type !== 'INTERNAL') {
        stockChange = -qty;
      } else if (destLoc.type === 'INTERNAL' && sourceLoc.type !== 'INTERNAL') {
        stockChange = qty;
      }

      if (stockChange !== 0) {
        const newStock = product.stock + stockChange;
        if (newStock < 0) {
          throw new Error(`Insufficient stock for move. Available: ${product.stock}`);
        }
        await client.query(
          'UPDATE products SET stock = $1, updated_at = NOW() WHERE id = $2',
          [newStock, productId]
        );
      }

      // 4. Record move in immutable ledger
      const { rows: moveRows } = await client.query(
        `INSERT INTO stock_moves (business_id, product_id, qty, source_location_id, dest_location_id, reference, user_id)
         VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING *`,
        [businessId, productId, qty, sourceLocationId, destLocationId, reference || 'Manual Move', userId]
      );

      await client.query('COMMIT');
      return moveRows[0];
    } catch (err) {
      await client.query('ROLLBACK');
      throw err;
    } finally {
      client.release();
    }
  },

  // Get chronological history of stock moves
  async getMoves(businessId, productId = null, { limit = 50, offset = 0 } = {}) {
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
      query += ` AND sm.product_id = $2`;
      params.push(productId);
      query += ` ORDER BY sm.created_at DESC LIMIT $3 OFFSET $4`;
      params.push(limit, offset);
    } else {
      query += ` ORDER BY sm.created_at DESC LIMIT $2 OFFSET $3`;
      params.push(limit, offset);
    }

    const { rows } = await pool.query(query, params);
    return rows;
  },

  // Legacy adjustStock wrapper for backwards compatibility
  async adjustStock(businessId, userId, data) {
    // Determine source/dest locations based on old `change` integer
    const { rows: locRows } = await pool.query(
      'SELECT id, type FROM locations WHERE business_id = $1',
      [businessId]
    );
    const internal = locRows.find(l => l.type === 'INTERNAL');
    const loss = locRows.find(l => l.type === 'LOSS');
    const supplier = locRows.find(l => l.type === 'SUPPLIER');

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
};

module.exports = InventoryModel;
