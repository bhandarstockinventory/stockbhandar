const pool = require('../config/db');
const { z } = require('zod');

const returnSchema = z.object({
  saleId: z.number().int().positive(),
  items: z.array(z.object({
    productId: z.number().int().positive(),
    quantity: z.number().positive(),
    unitPrice: z.number().positive(),
    reason: z.string().optional(),
  })).min(1),
  refundMethod: z.enum(['cash', 'upi', 'card', 'credit', 'bank_transfer']).optional().default('cash'),
  reason: z.string().optional(),
});

// ─── Get Fiscal Year Credit Note Number ────────────────────────────────────────

async function getNextCreditNoteNumber(businessId, client) {
  const now = new Date();
  const fy1 = now.getMonth() >= 3 ? now.getFullYear() : now.getFullYear() - 1;
  const fy2 = fy1 + 1;
  const prefix = `CN-${fy1}-${fy2}-`;

  const { rows } = await client.query(
    `SELECT credit_note_number FROM sales_returns
     WHERE business_id = $1 AND credit_note_number LIKE $2
     ORDER BY id DESC LIMIT 1`,
    [businessId, prefix + '%']
  );

  const lastNum = rows.length > 0 ? parseInt(rows[0].credit_note_number.replace(prefix, '')) : 0;
  return prefix + String(lastNum + 1).padStart(5, '0');
}

// ─── Create Return ─────────────────────────────────────────────────────────────

exports.createReturn = async (req, res) => {
  const parsed = returnSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: 'Invalid data', details: parsed.error.flatten() });

  const bId = req.user?.businessId || req.user?.business_id;
  const userId = req.user?.userId || req.user?.id;
  const { saleId, items, refundMethod, reason } = parsed.data;

  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    // Verify sale exists
    const { rows: saleRows } = await client.query(
      `SELECT id FROM sales WHERE id = $1 AND business_id = $2`, [saleId, bId]
    );
    if (saleRows.length === 0) { await client.query('ROLLBACK'); return res.status(404).json({ error: 'Sale not found' }); }

    // Validate return quantities against original sale items
    for (const item of items) {
      const { rows: origItems } = await client.query(
        `SELECT si.quantity as sold_qty, COALESCE(
           (SELECT SUM(ri.quantity) FROM return_items ri JOIN sales_returns sr ON ri.return_id = sr.id
            WHERE sr.sale_id = $1 AND ri.product_id = $2), 0) as already_returned
         FROM sale_items si WHERE si.sale_id = $1 AND si.product_id = $2`,
        [saleId, item.productId]
      );
      if (origItems.length === 0) { await client.query('ROLLBACK'); return res.status(400).json({ error: `Product ${item.productId} not found in sale` }); }
      const available = parseFloat(origItems[0].sold_qty) - parseFloat(origItems[0].already_returned);
      if (item.quantity > available) { await client.query('ROLLBACK'); return res.status(400).json({ error: `Cannot return ${item.quantity} units of product ${item.productId}. Only ${available} available.` }); }
    }

    const creditNoteNumber = await getNextCreditNoteNumber(bId, client);
    const subtotal = items.reduce((s, i) => s + i.quantity * i.unitPrice, 0);
    const gstAmount = subtotal * 0.18; // Default 18% — could be per-item in future
    const totalRefund = subtotal + gstAmount;

    const { rows: returnRows } = await client.query(
      `INSERT INTO sales_returns (business_id, sale_id, credit_note_number, subtotal, gst_amount, total_refund, refund_method, reason, created_by)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9) RETURNING *`,
      [bId, saleId, creditNoteNumber, subtotal, gstAmount, totalRefund, refundMethod, reason || null, userId]
    );
    const returnId = returnRows[0].id;

    // Insert return items + reverse stock
    for (const item of items) {
      await client.query(
        `INSERT INTO return_items (return_id, product_id, quantity, unit_price, total_price, reason)
         VALUES ($1,$2,$3,$4,$5,$6)`,
        [returnId, item.productId, item.quantity, item.unitPrice, item.quantity * item.unitPrice, item.reason || null]
      );

      // Add stock back
      await client.query(
        `UPDATE products SET stock = stock + $1 WHERE id = $2`, [item.quantity, item.productId]
      );

      // Log inventory change
      await client.query(
        `INSERT INTO inventory_logs (product_id, business_id, change_qty, reason, created_by)
         VALUES ($1,$2,$3,$4,$5)`,
        [item.productId, bId, item.quantity, `Return: ${creditNoteNumber}`, userId]
      );
    }

    await client.query('COMMIT');
    res.status(201).json(returnRows[0]);
  } catch (e) {
    await client.query('ROLLBACK');
    console.error('Create return error:', e);
    res.status(500).json({ error: 'Failed to create return' });
  } finally {
    client.release();
  }
};

// ─── List Returns ──────────────────────────────────────────────────────────────

exports.getReturns = async (req, res) => {
  const bId = req.user?.businessId || req.user?.business_id;
  const { limit = 50, offset = 0 } = req.query;

  const { rows } = await pool.query(
    `SELECT sr.*, s.total as original_sale_total,
            (SELECT string_agg(p.name, ', ') FROM return_items ri JOIN products p ON ri.product_id = p.id WHERE ri.return_id = sr.id) as product_names
     FROM sales_returns sr JOIN sales s ON sr.sale_id = s.id
     WHERE sr.business_id = $1
     ORDER BY sr.created_at DESC LIMIT $2 OFFSET $3`,
    [bId, parseInt(limit), parseInt(offset)]
  );
  res.json(rows);
};

// ─── Return Detail ─────────────────────────────────────────────────────────────

exports.getReturnDetail = async (req, res) => {
  const bId = req.user?.businessId || req.user?.business_id;

  const { rows: returnRows } = await pool.query(
    `SELECT sr.*, s.total as original_sale_total, u.name as created_by_name
     FROM sales_returns sr JOIN sales s ON sr.sale_id = s.id LEFT JOIN users u ON sr.created_by = u.id
     WHERE sr.id = $1 AND sr.business_id = $2`,
    [req.params.id, bId]
  );
  if (returnRows.length === 0) return res.status(404).json({ error: 'Return not found' });

  const { rows: items } = await pool.query(
    `SELECT ri.*, p.name as product_name, p.barcode FROM return_items ri JOIN products p ON ri.product_id = p.id WHERE ri.return_id = $1`,
    [req.params.id]
  );

  res.json({ ...returnRows[0], items });
};
