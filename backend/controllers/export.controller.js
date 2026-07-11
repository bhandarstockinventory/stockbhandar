const pool = require('../config/db');

// ─── CSV Helper ────────────────────────────────────────────────────────────────

function toCSV(rows, columns) {
  const header = columns.map(c => c.label).join(',');
  const body = rows.map(row => columns.map(c => {
    let val = row[c.key];
    if (val === null || val === undefined) val = '';
    val = String(val).replace(/"/g, '""');
    return `"${val}"`;
  }).join(',')).join('\n');
  return header + '\n' + body;
}

// ─── Sales Export ──────────────────────────────────────────────────────────────

exports.exportSales = async (req, res) => {
  const bId = req.user?.businessId || req.user?.business_id;
  const { startDate, endDate, format = 'csv' } = req.query;

  let query = `SELECT s.id, s.total, s.discount_amount, s.gst_amount, s.payment_type, s.status,
               c.name as customer_name, s.created_at
               FROM sales s LEFT JOIN customers c ON s.customer_id = c.id
               WHERE s.business_id = $1`;
  const params = [bId];
  let idx = 2;

  if (startDate) { query += ` AND s.created_at >= $${idx}`; params.push(startDate); idx++; }
  if (endDate) { query += ` AND s.created_at <= $${idx}`; params.push(endDate); idx++; }
  query += ` ORDER BY s.created_at DESC`;

  const { rows } = await pool.query(query, params);

  const columns = [
    { key: 'id', label: 'Sale ID' },
    { key: 'created_at', label: 'Date' },
    { key: 'customer_name', label: 'Customer' },
    { key: 'total', label: 'Total (₹)' },
    { key: 'discount_amount', label: 'Discount (₹)' },
    { key: 'gst_amount', label: 'GST (₹)' },
    { key: 'payment_type', label: 'Payment Type' },
    { key: 'status', label: 'Status' },
  ];

  const csv = toCSV(rows.map(r => ({ ...r, created_at: new Date(r.created_at).toLocaleDateString('en-IN') })), columns);
  res.setHeader('Content-Type', 'text/csv');
  res.setHeader('Content-Disposition', 'attachment; filename=sales_export.csv');
  res.send(csv);
};

// ─── Inventory Export ──────────────────────────────────────────────────────────

exports.exportInventory = async (req, res) => {
  const bId = req.user?.businessId || req.user?.business_id;

  const { rows } = await pool.query(
    `SELECT id, name, barcode, category, stock, cost_price, selling_price, gst_percent, hsn_code, product_type, track_inventory
     FROM products WHERE business_id = $1 AND is_deleted = false ORDER BY name`, [bId]
  );

  const columns = [
    { key: 'name', label: 'Product Name' },
    { key: 'barcode', label: 'Barcode' },
    { key: 'category', label: 'Category' },
    { key: 'stock', label: 'Stock' },
    { key: 'cost_price', label: 'Cost Price (₹)' },
    { key: 'selling_price', label: 'Selling Price (₹)' },
    { key: 'gst_percent', label: 'GST %' },
    { key: 'hsn_code', label: 'HSN Code' },
    { key: 'product_type', label: 'Type' },
  ];

  const csv = toCSV(rows, columns);
  res.setHeader('Content-Type', 'text/csv');
  res.setHeader('Content-Disposition', 'attachment; filename=inventory_export.csv');
  res.send(csv);
};

// ─── Expense Export ────────────────────────────────────────────────────────────

exports.exportExpenses = async (req, res) => {
  const bId = req.user?.businessId || req.user?.business_id;
  const { startDate, endDate } = req.query;

  let query = `SELECT e.id, e.amount, e.description, e.payment_method, e.expense_date, ec.name as category
               FROM expenses e LEFT JOIN expense_categories ec ON e.category_id = ec.id
               WHERE e.business_id = $1`;
  const params = [bId];
  let idx = 2;

  if (startDate) { query += ` AND e.expense_date >= $${idx}`; params.push(startDate); idx++; }
  if (endDate) { query += ` AND e.expense_date <= $${idx}`; params.push(endDate); idx++; }
  query += ` ORDER BY e.expense_date DESC`;

  const { rows } = await pool.query(query, params);

  const columns = [
    { key: 'id', label: 'ID' },
    { key: 'expense_date', label: 'Date' },
    { key: 'category', label: 'Category' },
    { key: 'description', label: 'Description' },
    { key: 'amount', label: 'Amount (₹)' },
    { key: 'payment_method', label: 'Payment' },
  ];

  const csv = toCSV(rows.map(r => ({ ...r, expense_date: new Date(r.expense_date).toLocaleDateString('en-IN') })), columns);
  res.setHeader('Content-Type', 'text/csv');
  res.setHeader('Content-Disposition', 'attachment; filename=expenses_export.csv');
  res.send(csv);
};

// ─── GST Export (GSTR-1 Format) ────────────────────────────────────────────────

exports.exportGST = async (req, res) => {
  const bId = req.user?.businessId || req.user?.business_id;
  const { startDate, endDate } = req.query;

  let query = `SELECT i.invoice_number, i.invoice_date, i.supply_type, i.place_of_supply,
               c.name as customer_name, c.gstin as customer_gstin,
               i.subtotal, i.cgst_amount, i.sgst_amount, i.igst_amount, i.total_gst, i.grand_total
               FROM invoices i LEFT JOIN customers c ON i.customer_id = c.id
               WHERE i.business_id = $1`;
  const params = [bId];
  let idx = 2;

  if (startDate) { query += ` AND i.invoice_date >= $${idx}`; params.push(startDate); idx++; }
  if (endDate) { query += ` AND i.invoice_date <= $${idx}`; params.push(endDate); idx++; }
  query += ` ORDER BY i.invoice_date ASC`;

  const { rows } = await pool.query(query, params);

  const columns = [
    { key: 'invoice_number', label: 'Invoice No.' },
    { key: 'invoice_date', label: 'Date' },
    { key: 'customer_name', label: 'Customer' },
    { key: 'customer_gstin', label: 'Customer GSTIN' },
    { key: 'supply_type', label: 'Supply Type' },
    { key: 'place_of_supply', label: 'Place of Supply' },
    { key: 'subtotal', label: 'Taxable Value (₹)' },
    { key: 'cgst_amount', label: 'CGST (₹)' },
    { key: 'sgst_amount', label: 'SGST (₹)' },
    { key: 'igst_amount', label: 'IGST (₹)' },
    { key: 'total_gst', label: 'Total GST (₹)' },
    { key: 'grand_total', label: 'Invoice Value (₹)' },
  ];

  const csv = toCSV(rows.map(r => ({ ...r, invoice_date: new Date(r.invoice_date).toLocaleDateString('en-IN') })), columns);
  res.setHeader('Content-Type', 'text/csv');
  res.setHeader('Content-Disposition', 'attachment; filename=gst_export.csv');
  res.send(csv);
};

// ─── Barcode Label HTML Generation ─────────────────────────────────────────────

exports.barcodeLabels = async (req, res) => {
  const bId = req.user?.businessId || req.user?.business_id;
  const { productIds, labelSize = '38x25' } = req.body;

  if (!productIds || !Array.isArray(productIds) || productIds.length === 0) {
    return res.status(400).json({ error: 'productIds array required' });
  }

  const placeholders = productIds.map((_, i) => `$${i + 2}`).join(',');
  const { rows } = await pool.query(
    `SELECT id, name, barcode, selling_price FROM products WHERE id IN (${placeholders}) AND business_id = $1`,
    [bId, ...productIds]
  );

  const [labelW, labelH] = labelSize.split('x').map(Number);

  const labels = rows.map(p => `
    <div class="label">
      <div class="name">${p.name}</div>
      <div class="barcode-area">
        <svg class="barcode" data-code="${p.barcode || p.id}"></svg>
      </div>
      <div class="price">₹${parseFloat(p.selling_price).toFixed(0)}</div>
      <div class="code">${p.barcode || `ID:${p.id}`}</div>
    </div>
  `).join('');

  const html = `<!DOCTYPE html>
<html><head><meta charset="utf-8">
<script src="https://cdn.jsdelivr.net/npm/jsbarcode@3.11.6/dist/JsBarcode.all.min.js"></script>
<style>
  @page { margin: 2mm; }
  body { margin: 0; padding: 0; font-family: 'Arial', sans-serif; }
  .grid { display: flex; flex-wrap: wrap; gap: 2mm; }
  .label {
    width: ${labelW}mm; height: ${labelH}mm;
    border: 0.3mm solid #ccc;
    padding: 1.5mm;
    display: flex; flex-direction: column;
    align-items: center; justify-content: center;
    overflow: hidden; page-break-inside: avoid;
  }
  .name { font-size: 7pt; font-weight: 700; text-align: center; max-height: 6mm; overflow: hidden; line-height: 1.2; }
  .barcode-area { margin: 1mm 0; }
  .barcode { max-width: ${labelW - 4}mm; max-height: ${labelH - 15}mm; }
  .price { font-size: 9pt; font-weight: 900; }
  .code { font-size: 6pt; color: #666; }
</style>
</head><body>
<div class="grid">${labels}</div>
<script>
  document.querySelectorAll('.barcode').forEach(svg => {
    try { JsBarcode(svg, svg.dataset.code, { width: 1.2, height: 30, fontSize: 0, margin: 0 }); }
    catch(e) { svg.parentNode.innerHTML = '<span style="font-size:6pt;color:red">Invalid</span>'; }
  });
</script>
</body></html>`;

  res.setHeader('Content-Type', 'text/html');
  res.send(html);
};

// ─── Purchase Order Export ─────────────────────────────────────────────────────

exports.exportPurchaseOrders = async (req, res) => {
  const bId = req.user?.businessId || req.user?.business_id;

  const { rows } = await pool.query(
    `SELECT po.po_number, po.order_date, po.status, po.subtotal, po.gst_amount, po.grand_total,
            s.name as supplier_name, po.received_at
     FROM purchase_orders po JOIN suppliers s ON po.supplier_id = s.id
     WHERE po.business_id = $1 ORDER BY po.order_date DESC`, [bId]
  );

  const columns = [
    { key: 'po_number', label: 'PO Number' },
    { key: 'order_date', label: 'Order Date' },
    { key: 'supplier_name', label: 'Supplier' },
    { key: 'status', label: 'Status' },
    { key: 'subtotal', label: 'Subtotal (₹)' },
    { key: 'gst_amount', label: 'GST (₹)' },
    { key: 'grand_total', label: 'Total (₹)' },
    { key: 'received_at', label: 'Received Date' },
  ];

  const csv = toCSV(rows.map(r => ({
    ...r,
    order_date: new Date(r.order_date).toLocaleDateString('en-IN'),
    received_at: r.received_at ? new Date(r.received_at).toLocaleDateString('en-IN') : '',
  })), columns);
  res.setHeader('Content-Type', 'text/csv');
  res.setHeader('Content-Disposition', 'attachment; filename=purchase_orders_export.csv');
  res.send(csv);
};
