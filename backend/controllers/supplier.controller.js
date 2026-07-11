const pool = require('../config/db');
const { z } = require('zod');

// ─── Zod Schemas ───────────────────────────────────────────────────────────────

const supplierSchema = z.object({
  name: z.string().min(1).max(200),
  contactPerson: z.string().optional(),
  phone: z.string().optional(),
  email: z.string().email().optional().or(z.literal('')),
  gstin: z.string().optional(),
  address: z.string().optional(),
  city: z.string().optional(),
  stateCode: z.string().optional(),
  paymentTerms: z.string().optional().default('Net 30'),
  notes: z.string().optional(),
});

const poItemSchema = z.object({
  productId: z.number().int().positive().optional().nullable(),
  description: z.string().optional(),
  quantity: z.number().positive(),
  unitCost: z.number().min(0),
  gstPercent: z.number().min(0).max(100).optional().default(0),
});

const createPOSchema = z.object({
  supplierId: z.number().int().positive(),
  items: z.array(poItemSchema).min(1),
  expectedDelivery: z.string().optional(),
  notes: z.string().optional(),
});

// ─── Supplier CRUD ─────────────────────────────────────────────────────────────

exports.createSupplier = async (req, res) => {
  const parsed = supplierSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: 'Invalid data', details: parsed.error.flatten() });

  const bId = req.user?.businessId || req.user?.business_id;
  const d = parsed.data;

  const { rows } = await pool.query(
    `INSERT INTO suppliers (business_id, name, contact_person, phone, email, gstin, address, city, state_code, payment_terms, notes)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11) RETURNING *`,
    [bId, d.name, d.contactPerson || null, d.phone || null, d.email || null, d.gstin || null,
     d.address || null, d.city || null, d.stateCode || null, d.paymentTerms, d.notes || null]
  );
  res.status(201).json(rows[0]);
};

exports.getSuppliers = async (req, res) => {
  const bId = req.user?.businessId || req.user?.business_id;
  const { rows } = await pool.query(
    `SELECT * FROM suppliers WHERE business_id = $1 AND is_active = true ORDER BY name ASC`, [bId]
  );
  res.json(rows);
};

exports.getSupplierById = async (req, res) => {
  const bId = req.user?.businessId || req.user?.business_id;
  const { rows } = await pool.query(
    `SELECT * FROM suppliers WHERE id = $1 AND business_id = $2`, [req.params.id, bId]
  );
  if (rows.length === 0) return res.status(404).json({ error: 'Supplier not found' });
  res.json(rows[0]);
};

exports.updateSupplier = async (req, res) => {
  const parsed = supplierSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: 'Invalid data', details: parsed.error.flatten() });

  const bId = req.user?.businessId || req.user?.business_id;
  const d = parsed.data;

  const { rows } = await pool.query(
    `UPDATE suppliers SET name=$1, contact_person=$2, phone=$3, email=$4, gstin=$5, address=$6, city=$7,
     state_code=$8, payment_terms=$9, notes=$10, updated_at=NOW()
     WHERE id=$11 AND business_id=$12 RETURNING *`,
    [d.name, d.contactPerson, d.phone, d.email, d.gstin, d.address, d.city,
     d.stateCode, d.paymentTerms, d.notes, req.params.id, bId]
  );
  if (rows.length === 0) return res.status(404).json({ error: 'Supplier not found' });
  res.json(rows[0]);
};

// ─── PO Number Generator ──────────────────────────────────────────────────────

async function generatePONumber(businessId) {
  const now = new Date();
  const fy = now.getMonth() >= 3 ? now.getFullYear() : now.getFullYear() - 1;
  const prefix = `PO-${fy}-${fy + 1}-`;

  const { rows } = await pool.query(
    `SELECT po_number FROM purchase_orders WHERE business_id = $1 AND po_number LIKE $2 ORDER BY id DESC LIMIT 1`,
    [businessId, prefix + '%']
  );

  let seq = 1;
  if (rows.length > 0) {
    const parts = rows[0].po_number.split('-');
    seq = parseInt(parts[parts.length - 1], 10) + 1;
  }
  return `${prefix}${String(seq).padStart(5, '0')}`;
}

// ─── Purchase Order CRUD ───────────────────────────────────────────────────────

exports.createPO = async (req, res) => {
  const parsed = createPOSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: 'Invalid data', details: parsed.error.flatten() });

  const bId = req.user?.businessId || req.user?.business_id;
  const userId = req.user?.id || req.user?.userId;
  const { supplierId, items, expectedDelivery, notes } = parsed.data;

  const client = await pool.connect();
  try {
    await client.query('BEGIN');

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
    const poNumber = await generatePONumber(bId);

    const { rows } = await client.query(
      `INSERT INTO purchase_orders (business_id, supplier_id, po_number, expected_delivery, subtotal, gst_amount, grand_total, notes, created_by)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9) RETURNING *`,
      [bId, supplierId, poNumber, expectedDelivery || null, subtotal, totalGst, grandTotal, notes || null, userId]
    );
    const po = rows[0];

    for (const item of resolvedItems) {
      await client.query(
        `INSERT INTO purchase_order_items (po_id, product_id, description, quantity, unit_cost, gst_percent, total)
         VALUES ($1,$2,$3,$4,$5,$6,$7)`,
        [po.id, item.productId || null, item.description || '', item.quantity, item.unitCost, item.gstPercent, item.total]
      );
    }

    await client.query('COMMIT');
    res.status(201).json({ ...po, items: resolvedItems });
  } catch (err) {
    await client.query('ROLLBACK');
    console.error('Create PO error:', err);
    res.status(500).json({ error: err.message });
  } finally {
    client.release();
  }
};

exports.getPOs = async (req, res) => {
  const bId = req.user?.businessId || req.user?.business_id;
  const { status, limit = 50, offset = 0 } = req.query;

  let query = `SELECT po.*, s.name as supplier_name FROM purchase_orders po
               JOIN suppliers s ON po.supplier_id = s.id WHERE po.business_id = $1`;
  const params = [bId];
  let idx = 2;

  if (status) { query += ` AND po.status = $${idx}`; params.push(status); idx++; }
  query += ` ORDER BY po.created_at DESC LIMIT $${idx} OFFSET $${idx + 1}`;
  params.push(parseInt(limit), parseInt(offset));

  const { rows } = await pool.query(query, params);
  res.json(rows);
};

exports.getPOById = async (req, res) => {
  const bId = req.user?.businessId || req.user?.business_id;
  const { rows: poRows } = await pool.query(
    `SELECT po.*, s.name as supplier_name, s.phone as supplier_phone, s.gstin as supplier_gstin
     FROM purchase_orders po JOIN suppliers s ON po.supplier_id = s.id
     WHERE po.id = $1 AND po.business_id = $2`, [req.params.id, bId]
  );
  if (poRows.length === 0) return res.status(404).json({ error: 'PO not found' });

  const { rows: items } = await pool.query(
    `SELECT poi.*, p.name as product_name FROM purchase_order_items poi
     LEFT JOIN products p ON poi.product_id = p.id WHERE poi.po_id = $1 ORDER BY poi.id`, [req.params.id]
  );
  res.json({ ...poRows[0], items });
};

exports.receivePO = async (req, res) => {
  const bId = req.user?.businessId || req.user?.business_id;
  const client = await pool.connect();

  try {
    await client.query('BEGIN');

    const { rows: poRows } = await client.query(
      `SELECT * FROM purchase_orders WHERE id = $1 AND business_id = $2 AND status != 'RECEIVED'`,
      [req.params.id, bId]
    );
    if (poRows.length === 0) return res.status(404).json({ error: 'PO not found or already received' });

    const { rows: items } = await client.query(
      `SELECT * FROM purchase_order_items WHERE po_id = $1`, [req.params.id]
    );

    // Add stock for each item
    for (const item of items) {
      if (item.product_id) {
        await client.query(
          `UPDATE products SET stock = stock + $1, cost_price = $2, updated_at = NOW() WHERE id = $3 AND business_id = $4`,
          [item.quantity, item.unit_cost, item.product_id, bId]
        );
        await client.query(
          `INSERT INTO inventory_logs (product_id, business_id, change, reason) VALUES ($1,$2,$3,$4)`,
          [item.product_id, bId, item.quantity, `PO ${poRows[0].po_number} received`]
        );
        await client.query(
          `UPDATE purchase_order_items SET received_qty = $1 WHERE id = $2`, [item.quantity, item.id]
        );
      }
    }

    await client.query(
      `UPDATE purchase_orders SET status = 'RECEIVED', received_at = NOW(), updated_at = NOW() WHERE id = $1`,
      [req.params.id]
    );

    await client.query('COMMIT');
    res.json({ message: 'PO received, stock updated' });
  } catch (err) {
    await client.query('ROLLBACK');
    console.error('Receive PO error:', err);
    res.status(500).json({ error: err.message });
  } finally {
    client.release();
  }
};
