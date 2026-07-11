const pool = require('../config/db');
const { z } = require('zod');

// ─── Zod Schemas ───────────────────────────────────────────────────────────────

const invoiceItemSchema = z.object({
  productId: z.number().int().positive().optional(),
  description: z.string().optional(),
  hsnCode: z.string().optional(),
  quantity: z.number().positive(),
  unitPrice: z.number().min(0),
  discountPercent: z.number().min(0).max(100).optional().default(0),
  gstPercent: z.number().min(0).max(100).optional().default(0),
});

const createInvoiceSchema = z.object({
  saleId: z.number().int().positive().optional(),
  customerId: z.number().int().positive().optional().nullable(),
  items: z.array(invoiceItemSchema).min(1),
  discountAmount: z.number().min(0).optional().default(0),
  notes: z.string().optional(),
  dueDate: z.string().optional(),
  placeOfSupply: z.string().optional(),
});

// ─── Helper: Generate Invoice Number ───────────────────────────────────────────

async function generateInvoiceNumber(businessId) {
  const now = new Date();
  const fy = now.getMonth() >= 3 ? now.getFullYear() : now.getFullYear() - 1;
  const prefix = `INV-${fy}-${fy + 1}-`;

  const { rows } = await pool.query(
    `SELECT invoice_number FROM invoices 
     WHERE business_id = $1 AND invoice_number LIKE $2 
     ORDER BY id DESC LIMIT 1`,
    [businessId, prefix + '%']
  );

  let seq = 1;
  if (rows.length > 0) {
    const last = rows[0].invoice_number;
    const parts = last.split('-');
    seq = parseInt(parts[parts.length - 1], 10) + 1;
  }

  return `${prefix}${String(seq).padStart(5, '0')}`;
}

// ─── Helper: Calculate GST Split ───────────────────────────────────────────────

function calculateGstSplit(taxableAmount, gstPercent, isInterState) {
  const totalGst = (taxableAmount * gstPercent) / 100;
  if (isInterState) {
    return { cgst: 0, sgst: 0, igst: parseFloat(totalGst.toFixed(2)) };
  }
  const half = totalGst / 2;
  return {
    cgst: parseFloat(half.toFixed(2)),
    sgst: parseFloat(half.toFixed(2)),
    igst: 0,
  };
}

// ─── Controllers ───────────────────────────────────────────────────────────────

exports.createInvoice = async (req, res) => {
  const parsed = createInvoiceSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: 'Invalid invoice data', details: parsed.error.flatten() });
  }

  const businessId = req.user?.businessId || req.user?.business_id;
  if (!businessId) return res.status(401).json({ error: 'Unauthorized' });

  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    const { saleId, customerId, items, discountAmount, notes, dueDate, placeOfSupply } = parsed.data;

    // Determine inter-state vs intra-state
    const { rows: bizRows } = await client.query('SELECT state_code, gstin FROM businesses WHERE id = $1', [businessId]);
    const biz = bizRows[0] || {};
    
    let customerStateCode = placeOfSupply || null;
    let supplyType = 'B2C';
    
    if (customerId) {
      const { rows: custRows } = await client.query('SELECT state_code, gstin FROM customers WHERE id = $1', [customerId]);
      const cust = custRows[0] || {};
      customerStateCode = customerStateCode || cust.state_code;
      supplyType = cust.gstin ? 'B2B' : 'B2C';
    }

    const isInterState = biz.state_code && customerStateCode && biz.state_code !== customerStateCode;

    // Calculate line items
    let subtotal = 0, totalCgst = 0, totalSgst = 0, totalIgst = 0;
    const resolvedItems = [];

    for (const item of items) {
      let hsnCode = item.hsnCode || '';
      let gstPercent = item.gstPercent || 0;

      // Fill from product if available
      if (item.productId) {
        const { rows } = await client.query(
          'SELECT hsn_code, gst_percent, name FROM products WHERE id = $1 AND business_id = $2',
          [item.productId, businessId]
        );
        if (rows.length > 0) {
          hsnCode = hsnCode || rows[0].hsn_code || '';
          gstPercent = gstPercent || parseFloat(rows[0].gst_percent) || 0;
        }
      }

      const lineSubtotal = item.quantity * item.unitPrice;
      const discPortion = lineSubtotal * (item.discountPercent / 100);
      const taxableAmount = parseFloat((lineSubtotal - discPortion).toFixed(2));
      const gst = calculateGstSplit(taxableAmount, gstPercent, isInterState);

      subtotal += taxableAmount;
      totalCgst += gst.cgst;
      totalSgst += gst.sgst;
      totalIgst += gst.igst;

      resolvedItems.push({
        productId: item.productId || null,
        description: item.description || '',
        hsnCode,
        quantity: item.quantity,
        unitPrice: item.unitPrice,
        discountPercent: item.discountPercent,
        taxableAmount,
        gstPercent,
        cgst: gst.cgst,
        sgst: gst.sgst,
        igst: gst.igst,
        total: parseFloat((taxableAmount + gst.cgst + gst.sgst + gst.igst).toFixed(2)),
      });
    }

    const totalGst = parseFloat((totalCgst + totalSgst + totalIgst).toFixed(2));
    const grandTotal = parseFloat((subtotal - discountAmount + totalGst).toFixed(2));
    const invoiceNumber = await generateInvoiceNumber(businessId);

    const { rows: invRows } = await client.query(
      `INSERT INTO invoices (business_id, sale_id, customer_id, invoice_number, due_date, supply_type, place_of_supply,
         subtotal, discount_amount, cgst_amount, sgst_amount, igst_amount, total_gst, grand_total, notes)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15) RETURNING *`,
      [businessId, saleId || null, customerId || null, invoiceNumber, dueDate || null,
       supplyType, customerStateCode || biz.state_code || null,
       subtotal, discountAmount, totalCgst, totalSgst, totalIgst, totalGst, grandTotal, notes || null]
    );
    const invoice = invRows[0];

    // Insert line items
    for (const item of resolvedItems) {
      await client.query(
        `INSERT INTO invoice_items (invoice_id, product_id, description, hsn_code, quantity, unit_price,
           discount_percent, taxable_amount, gst_percent, cgst_amount, sgst_amount, igst_amount, total)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13)`,
        [invoice.id, item.productId, item.description, item.hsnCode, item.quantity, item.unitPrice,
         item.discountPercent, item.taxableAmount, item.gstPercent, item.cgst, item.sgst, item.igst, item.total]
      );
    }

    await client.query('COMMIT');

    res.status(201).json({ ...invoice, items: resolvedItems });
  } catch (err) {
    await client.query('ROLLBACK');
    console.error('Create invoice error:', err);
    res.status(500).json({ error: err.message });
  } finally {
    client.release();
  }
};

exports.getInvoices = async (req, res) => {
  const businessId = req.user?.businessId || req.user?.business_id;
  const { limit = 50, offset = 0, status } = req.query;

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
  params.push(parseInt(limit), parseInt(offset));

  const { rows } = await pool.query(query, params);
  res.json(rows);
};

exports.getInvoiceById = async (req, res) => {
  const businessId = req.user?.businessId || req.user?.business_id;
  const { id } = req.params;

  const { rows: invRows } = await pool.query(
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

  if (invRows.length === 0) return res.status(404).json({ error: 'Invoice not found' });

  const { rows: itemRows } = await pool.query(
    `SELECT ii.*, p.name as product_name, p.barcode 
     FROM invoice_items ii LEFT JOIN products p ON ii.product_id = p.id
     WHERE ii.invoice_id = $1 ORDER BY ii.id`,
    [id]
  );

  res.json({ ...invRows[0], items: itemRows });
};

exports.generateFromSale = async (req, res) => {
  const businessId = req.user?.businessId || req.user?.business_id;
  const { saleId } = req.params;

  // Load the sale and its items
  const { rows: saleRows } = await pool.query(
    'SELECT * FROM sales WHERE id = $1 AND business_id = $2', [saleId, businessId]
  );
  if (saleRows.length === 0) return res.status(404).json({ error: 'Sale not found' });

  const sale = saleRows[0];
  const { rows: saleItems } = await pool.query(
    `SELECT si.*, p.name, p.hsn_code, p.gst_percent 
     FROM sale_items si JOIN products p ON si.product_id = p.id 
     WHERE si.sale_id = $1`, [saleId]
  );

  // Build invoice payload from sale
  req.body = {
    saleId: sale.id,
    customerId: sale.customer_id,
    items: saleItems.map(si => ({
      productId: si.product_id,
      description: si.name,
      hsnCode: si.hsn_code || '',
      quantity: parseFloat(si.quantity),
      unitPrice: parseFloat(si.unit_price),
      gstPercent: parseFloat(si.gst_percent) || 0,
      discountPercent: 0,
    })),
    discountAmount: parseFloat(sale.discount_amount) || 0,
  };

  // Delegate to createInvoice
  return exports.createInvoice(req, res);
};
