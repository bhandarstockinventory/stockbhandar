const db = require('../config/db');
const { z } = require('zod');

// ─── Zod Validation Schemas ────────────────────────────────────────────────────

const pullSyncQuerySchema = z.object({
  since: z.string().optional().default('1970-01-01T00:00:00.000Z'),
  limit: z.coerce.number().int().min(1).max(1000).optional().default(500),
  offset: z.coerce.number().int().min(0).optional().default(0),
});

const syncItemSchema = z.object({
  queue_id: z.any(),
  action: z.enum(['create_product', 'update_product', 'create_sale', 'update_stock']),
  payload: z.any(),
});

const batchSyncBodySchema = z.array(syncItemSchema);

// ─── Pull Sync (Delta Sync with Cursor Pagination) ─────────────────────────────

exports.pullSync = async (req, res) => {
  try {
    const businessId = req.user?.businessId || req.user?.business_id;
    if (!businessId) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    // Validate query params
    const parsed = pullSyncQuerySchema.safeParse(req.query);
    if (!parsed.success) {
      return res.status(400).json({ error: 'Invalid query parameters', details: parsed.error.flatten() });
    }

    const { since, limit, offset } = parsed.data;

    // Paginated delta fetch
    const countResult = await db.query(
      `SELECT COUNT(*) as total FROM products WHERE business_id = $1 AND updated_at > $2`,
      [businessId, since]
    );
    const totalCount = parseInt(countResult.rows[0].total, 10);

    const result = await db.query(
      `SELECT id as remote_id, name, price, stock, barcode, updated_at, is_deleted 
       FROM products 
       WHERE business_id = $1 AND updated_at > $2
       ORDER BY updated_at ASC
       LIMIT $3 OFFSET $4`,
      [businessId, since, limit, offset]
    );

    const products = result.rows.map(row => ({
      ...row,
      id: row.remote_id
    }));

    const hasMore = (offset + products.length) < totalCount;

    res.json({
      products,
      pagination: {
        total: totalCount,
        limit,
        offset,
        hasMore,
        nextOffset: hasMore ? offset + limit : null,
      }
    });
  } catch (error) {
    console.error('Pull Sync Error:', error);
    res.status(500).json({ error: 'Failed to pull sync data' });
  }
};

// ─── Push Sync (Batch with Zod Validation & Transactions) ──────────────────────

exports.batchSync = async (req, res) => {
  try {
    const businessId = req.user?.businessId || req.user?.business_id;
    if (!businessId) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    // Validate entire batch payload
    const parsed = batchSyncBodySchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: 'Invalid sync payload', details: parsed.error.flatten() });
    }

    if (!Array.isArray(req.body) || req.body.length === 0) {
      return res.status(400).json({ error: 'Sync batch must be a non-empty array' });
    }

    const items = parsed.data;
    const results = [];

    for (const item of items) {
      const { queue_id, action, payload } = item;
      
      try {
        if (action === 'create_product') {
          const { id: localId, name, price, stock, barcode } = payload;
          
          const insertRes = await db.query(
            `INSERT INTO products (business_id, name, price, stock, barcode, updated_at) 
             VALUES ($1, $2, $3, $4, $5, NOW()) RETURNING id`,
            [businessId, name, price || 0, stock || 0, barcode || null]
          );
          
          results.push({ 
            queue_id, 
            status: 'success', 
            action, 
            remote_id: insertRes.rows[0].id 
          });
        } 
        else if (action === 'update_product') {
           const { id: localId, remote_id, name, price, stock, barcode } = payload;
           const targetId = remote_id || localId;
           
           if (!isNaN(targetId)) {
             await db.query(`
               UPDATE products 
               SET name = $1, price = $2, stock = $3, barcode = $4, updated_at = NOW()
               WHERE id = $5 AND business_id = $6
             `, [name, price, stock, barcode, targetId, businessId]);
           }
           
           results.push({ queue_id, status: 'success', action, remote_id: targetId });
        }
        else if (action === 'create_sale') {
          // ── Wrap entire sale in a transaction ──
          const client = await db.connect();
          try {
            await client.query('BEGIN');

            const { total, payment_type, customer_id, session_id, items: saleItems } = payload;
            const userId = req.user?.id || req.user?.userId || 1;
            const status = payment_type === 'Customer Account' ? 'CREDIT' : 'PAID';
            
            const saleRes = await client.query(
              `INSERT INTO sales (business_id, user_id, session_id, customer_id, subtotal, total, payment_type, status, created_at) 
               VALUES ($1, $2, $3, $4, $5, $6, $7, $8, NOW()) RETURNING id`,
              [businessId, userId, session_id || null, customer_id || null, total, total, payment_type || 'cash', status]
            );
            const newSaleId = saleRes.rows[0].id;

            if (status === 'CREDIT' && customer_id) {
              await client.query(
                `UPDATE customers SET total_due = total_due + $1 WHERE id = $2 AND business_id = $3`,
                [total, customer_id, businessId]
              );
            }

            if (saleItems && saleItems.length > 0) {
              for (const sItem of saleItems) {
                const pId = sItem.remote_id || sItem.productId;
                if (!isNaN(pId)) {
                  const prodCheck = await client.query('SELECT id FROM products WHERE id = $1 AND business_id = $2', [pId, businessId]);
                  
                  if (prodCheck.rows.length > 0) {
                    await client.query(
                      `INSERT INTO sale_items (sale_id, product_id, quantity, unit_price, total_price)
                       VALUES ($1, $2, $3, $4, $5)`,
                      [newSaleId, pId, sItem.quantity, sItem.price, sItem.quantity * sItem.price]
                    );
                    await client.query(
                      `UPDATE products SET stock = stock - $1, updated_at = NOW() WHERE id = $2 AND business_id = $3`,
                      [sItem.quantity, pId, businessId]
                    );
                  } else {
                    console.warn(`Sync Warning: Skipping sale item for product ${pId} (not found on backend).`);
                  }
                }
              }
            }

            await client.query('COMMIT');
            results.push({ queue_id, status: 'success', action, remote_id: newSaleId });
          } catch (txErr) {
            await client.query('ROLLBACK');
            throw txErr;
          } finally {
            client.release();
          }
        }
        else if (action === 'update_stock') {
          const { remote_id, stock } = payload;
          if (!isNaN(remote_id)) {
            await db.query(
              `UPDATE products SET stock = $1, updated_at = NOW() WHERE id = $2 AND business_id = $3`,
              [stock, remote_id, businessId]
            );
          }
          results.push({ queue_id, status: 'success', action, remote_id });
        }
        else {
          results.push({ queue_id, status: 'success', action });
        }
      } catch (err) {
        console.error(`Error processing queue item ${queue_id}:`, err.message);
        results.push({ queue_id, status: 'failed', action, error: err.message });
      }
    }

    res.json({ results });
  } catch (error) {
    console.error('Batch Sync Error:', error);
    res.status(500).json({ error: 'Failed to process sync batch' });
  }
};
