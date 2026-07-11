const pool = require('../config/db');

const ReportController = {
  // GET /api/reports/daily-sale?sessionId=X
  async dailySale(req, res) {
    try {
      const { sessionId } = req.query;
      const businessId = req.user.businessId;

      if (!sessionId) {
        return res.status(400).json({ error: 'sessionId is required.' });
      }

      // 1. Session info
      const { rows: sessionRows } = await pool.query(
        `SELECT ps.*, u.name as user_name, b.name as business_name
         FROM pos_sessions ps
         JOIN users u ON ps.user_id = u.id
         JOIN businesses b ON ps.business_id = b.id
         WHERE ps.id = $1 AND ps.business_id = $2`,
        [sessionId, businessId]
      );
      if (sessionRows.length === 0) return res.status(404).json({ error: 'Session not found.' });
      const session = sessionRows[0];

      // 2. All sales in session with items
      const { rows: sales } = await pool.query(
        `SELECT s.*, c.name as customer_name
         FROM sales s
         LEFT JOIN customers c ON s.customer_id = c.id
         WHERE s.session_id = $1
         ORDER BY s.created_at ASC`,
        [sessionId]
      );

      // 3. All sale items grouped by category
      const { rows: itemRows } = await pool.query(
        `SELECT p.category, p.name as product_name, p.barcode,
                SUM(si.quantity) as total_qty,
                SUM(si.total_price) as total_amount
         FROM sale_items si
         JOIN products p ON si.product_id = p.id
         JOIN sales s ON si.sale_id = s.id
         WHERE s.session_id = $1
         GROUP BY p.category, p.name, p.barcode
         ORDER BY p.category, p.name`,
        [sessionId]
      );

      // 4. Payment aggregates
      const { rows: paymentAgg } = await pool.query(
        `SELECT payment_type, COUNT(*) as count, SUM(total) as total
         FROM sales WHERE session_id = $1
         GROUP BY payment_type`,
        [sessionId]
      );

      // 5. Cash IO
      const { rows: cashIO } = await pool.query(
        'SELECT * FROM cash_in_out WHERE session_id = $1 ORDER BY created_at ASC',
        [sessionId]
      );

      // 6. Totals
      const totalOrders = sales.length;
      const grandTotal = sales.reduce((s, r) => s + parseFloat(r.total), 0);
      const totalDiscount = sales.reduce((s, r) => s + parseFloat(r.discount_amount || 0), 0);
      const totalTax = sales.reduce((s, r) => s + parseFloat(r.gst_amount || 0), 0);

      // Group items by category
      const categories = {};
      itemRows.forEach(item => {
        const cat = item.category || 'Uncategorized';
        if (!categories[cat]) categories[cat] = [];
        categories[cat].push(item);
      });

      const today = new Date().toLocaleDateString('en-IN', { day: '2-digit', month: '2-digit', year: 'numeric' });

      // Build HTML
      const html = `<!DOCTYPE html>
<html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Daily Sales Report</title>
<style>
  * { margin: 0; padding: 0; box-sizing: border-box; }
  body { font-family: 'Segoe UI', system-ui, sans-serif; color: #1e293b; background: #f8fafc; padding: 24px; }
  .report { max-width: 800px; margin: 0 auto; background: white; border: 1px solid #e2e8f0; border-radius: 8px; padding: 32px; }
  h1 { font-size: 24px; margin-bottom: 4px; }
  .meta { color: #64748b; font-size: 14px; margin-bottom: 24px; }
  .date-badge { display: inline-block; border: 1px solid #cbd5e1; border-radius: 4px; padding: 4px 12px; font-size: 13px; margin-bottom: 24px; }
  .section { margin-bottom: 24px; }
  .section-title { font-size: 14px; font-weight: 700; text-transform: uppercase; color: #10b981; padding: 6px 12px; background: #d1fae5; border-left: 3px solid #10b981; margin-bottom: 12px; }
  table { width: 100%; border-collapse: collapse; margin-bottom: 16px; }
  th, td { padding: 8px 12px; text-align: left; border-bottom: 1px solid #e2e8f0; font-size: 14px; }
  th { font-weight: 600; color: #64748b; font-size: 12px; text-transform: uppercase; }
  .text-right { text-align: right; }
  .cat-header { font-weight: 700; background: #f1f5f9; }
  .total-row { font-weight: 700; border-top: 2px solid #1e293b; }
  .grand-total { font-size: 18px; font-weight: 800; }
  .summary-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; margin-bottom: 24px; }
  .summary-card { padding: 16px; border: 1px solid #e2e8f0; border-radius: 8px; }
  .summary-card .label { font-size: 12px; color: #64748b; text-transform: uppercase; font-weight: 600; }
  .summary-card .value { font-size: 24px; font-weight: 700; margin-top: 4px; }
  @media print { body { padding: 0; background: white; } .report { border: none; box-shadow: none; } }
</style></head><body>
<div class="report">
  <h1>Daily Sales Report</h1>
  <div class="meta">${session.user_name} &mdash; ${session.business_name} &mdash; Session #${session.id}</div>
  <div class="date-badge">As of ${today}</div>

  <div class="summary-grid">
    <div class="summary-card"><div class="label">Total Orders</div><div class="value">${totalOrders}</div></div>
    <div class="summary-card"><div class="label">Grand Total</div><div class="value grand-total">₹${grandTotal.toFixed(2)}</div></div>
  </div>

  <div class="section">
    <div class="section-title">Sales by Product</div>
    <table>
      <thead><tr><th>Product</th><th class="text-right">Qty</th><th class="text-right">Amount</th></tr></thead>
      <tbody>
      ${Object.entries(categories).map(([cat, items]) => `
        <tr class="cat-header"><td colspan="3">${cat}</td></tr>
        ${items.map(i => `<tr><td>&nbsp;&nbsp;${i.product_name}</td><td class="text-right">${parseFloat(i.total_qty)}</td><td class="text-right">₹${parseFloat(i.total_amount).toFixed(2)}</td></tr>`).join('')}
      `).join('')}
      <tr class="total-row"><td>Total</td><td class="text-right">${itemRows.reduce((s, i) => s + parseFloat(i.total_qty), 0)}</td><td class="text-right">₹${grandTotal.toFixed(2)}</td></tr>
      </tbody>
    </table>
  </div>

  <div class="section">
    <div class="section-title">Taxes</div>
    <table><tbody>
      <tr><td>GST Total</td><td class="text-right">₹${totalTax.toFixed(2)}</td></tr>
    </tbody></table>
  </div>

  <div class="section">
    <div class="section-title">Payments</div>
    <table><tbody>
      ${paymentAgg.map(p => `<tr><td>${p.payment_type} (${p.count} orders)</td><td class="text-right">₹${parseFloat(p.total).toFixed(2)}</td></tr>`).join('')}
      <tr class="total-row"><td>Total</td><td class="text-right grand-total">₹${grandTotal.toFixed(2)}</td></tr>
    </tbody></table>
  </div>

  ${totalDiscount > 0 ? `
  <div class="section">
    <div class="section-title">Discounts</div>
    <table><tbody><tr><td>Total Discounts</td><td class="text-right">₹${totalDiscount.toFixed(2)}</td></tr></tbody></table>
  </div>` : ''}

  <div class="section">
    <div class="section-title">Session Control</div>
    <table><tbody>
      <tr><td>Opening Cash</td><td class="text-right">₹${parseFloat(session.opening_cash).toFixed(2)}</td></tr>
      <tr><td>Total Sales</td><td class="text-right">₹${grandTotal.toFixed(2)}</td></tr>
      <tr><td>Total Transactions</td><td class="text-right">${totalOrders}</td></tr>
      ${cashIO.length > 0 ? cashIO.map(c => `<tr><td>Cash ${c.type}: ${c.reason}</td><td class="text-right">₹${parseFloat(c.amount).toFixed(2)}</td></tr>`).join('') : ''}
    </tbody></table>
  </div>

  <div class="section">
    <div class="section-title">Transaction Log</div>
    <table>
      <thead><tr><th>#</th><th>Time</th><th>Payment</th><th>Customer</th><th class="text-right">Amount</th></tr></thead>
      <tbody>
      ${sales.map((s, i) => `<tr><td>${i+1}</td><td>${new Date(s.created_at).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}</td><td>${s.payment_type}</td><td>${s.customer_name || '—'}</td><td class="text-right">₹${parseFloat(s.total).toFixed(2)}</td></tr>`).join('')}
      </tbody>
    </table>
  </div>
</div></body></html>`;

      res.setHeader('Content-Type', 'text/html');
      res.send(html);
    } catch (err) {
      console.error('Daily Sale Report error:', err);
      res.status(500).json({ error: 'Failed to generate report.' });
    }
  }
};

module.exports = ReportController;
