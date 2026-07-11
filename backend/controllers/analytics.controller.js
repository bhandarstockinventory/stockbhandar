const pool = require('../config/db');
const { z } = require('zod');

const dateRangeSchema = z.object({
  startDate: z.string().optional(),
  endDate: z.string().optional(),
  period: z.enum(['today', '7d', '30d', '90d', '1y', 'custom']).optional().default('30d'),
});

function getDateRange(period, startDate, endDate) {
  const now = new Date();
  let start, end = now.toISOString();

  switch (period) {
    case 'today': start = new Date(now.setHours(0,0,0,0)).toISOString(); break;
    case '7d': start = new Date(now.getTime() - 7*24*60*60*1000).toISOString(); break;
    case '30d': start = new Date(now.getTime() - 30*24*60*60*1000).toISOString(); break;
    case '90d': start = new Date(now.getTime() - 90*24*60*60*1000).toISOString(); break;
    case '1y': start = new Date(now.getTime() - 365*24*60*60*1000).toISOString(); break;
    case 'custom': start = startDate || new Date(now.getTime() - 30*24*60*60*1000).toISOString(); end = endDate || new Date().toISOString(); break;
    default: start = new Date(now.getTime() - 30*24*60*60*1000).toISOString();
  }
  return { start, end };
}

// ─── Sales Trend (Time Series) ─────────────────────────────────────────────────

exports.salesTrend = async (req, res) => {
  const bId = req.user?.businessId || req.user?.business_id;
  const parsed = dateRangeSchema.safeParse(req.query);
  if (!parsed.success) return res.status(400).json({ error: 'Invalid params' });

  const { start, end } = getDateRange(parsed.data.period, parsed.data.startDate, parsed.data.endDate);

  const { rows } = await pool.query(`
    SELECT DATE(created_at) as date,
           COUNT(*) as orders,
           COALESCE(SUM(total), 0) as revenue,
           COALESCE(SUM(discount_amount), 0) as discounts,
           COALESCE(SUM(gst_amount), 0) as gst
    FROM sales 
    WHERE business_id = $1 AND created_at >= $2 AND created_at <= $3
    GROUP BY DATE(created_at) ORDER BY date ASC
  `, [bId, start, end]);

  // Summary
  const totalRevenue = rows.reduce((s, r) => s + parseFloat(r.revenue), 0);
  const totalOrders = rows.reduce((s, r) => s + parseInt(r.orders), 0);
  const avgOrderValue = totalOrders > 0 ? totalRevenue / totalOrders : 0;

  res.json({
    trend: rows.map(r => ({ date: r.date, orders: parseInt(r.orders), revenue: parseFloat(r.revenue), discounts: parseFloat(r.discounts), gst: parseFloat(r.gst) })),
    summary: { totalRevenue, totalOrders, avgOrderValue: parseFloat(avgOrderValue.toFixed(2)) },
  });
};

// ─── Category Breakdown ────────────────────────────────────────────────────────

exports.categoryBreakdown = async (req, res) => {
  const bId = req.user?.businessId || req.user?.business_id;
  const parsed = dateRangeSchema.safeParse(req.query);
  if (!parsed.success) return res.status(400).json({ error: 'Invalid params' });

  const { start, end } = getDateRange(parsed.data.period, parsed.data.startDate, parsed.data.endDate);

  const { rows } = await pool.query(`
    SELECT COALESCE(p.category, 'Uncategorized') as category,
           COUNT(DISTINCT s.id) as orders,
           SUM(si.quantity) as units_sold,
           SUM(si.total_price) as revenue
    FROM sale_items si
    JOIN sales s ON si.sale_id = s.id
    JOIN products p ON si.product_id = p.id
    WHERE s.business_id = $1 AND s.created_at >= $2 AND s.created_at <= $3
    GROUP BY p.category ORDER BY revenue DESC
  `, [bId, start, end]);

  res.json(rows.map(r => ({
    category: r.category,
    orders: parseInt(r.orders),
    unitsSold: parseFloat(r.units_sold),
    revenue: parseFloat(r.revenue),
  })));
};

// ─── Profit Analysis ───────────────────────────────────────────────────────────

exports.profitAnalysis = async (req, res) => {
  const bId = req.user?.businessId || req.user?.business_id;
  const parsed = dateRangeSchema.safeParse(req.query);
  if (!parsed.success) return res.status(400).json({ error: 'Invalid params' });

  const { start, end } = getDateRange(parsed.data.period, parsed.data.startDate, parsed.data.endDate);

  // Overall profit
  const { rows: overall } = await pool.query(`
    SELECT COALESCE(SUM(si.total_price), 0) as revenue,
           COALESCE(SUM(si.quantity * p.cost_price), 0) as cogs,
           COALESCE(SUM(si.total_price) - SUM(si.quantity * p.cost_price), 0) as gross_profit
    FROM sale_items si
    JOIN sales s ON si.sale_id = s.id
    JOIN products p ON si.product_id = p.id
    WHERE s.business_id = $1 AND s.created_at >= $2 AND s.created_at <= $3
  `, [bId, start, end]);

  // Per-product margins (top 10 by profit)
  const { rows: productMargins } = await pool.query(`
    SELECT p.name, p.barcode,
           SUM(si.quantity) as qty,
           SUM(si.total_price) as revenue,
           SUM(si.quantity * p.cost_price) as cost,
           SUM(si.total_price) - SUM(si.quantity * p.cost_price) as profit,
           CASE WHEN SUM(si.total_price) > 0 
                THEN ROUND(((SUM(si.total_price) - SUM(si.quantity * p.cost_price)) / SUM(si.total_price)) * 100, 1)
                ELSE 0 END as margin_percent
    FROM sale_items si
    JOIN sales s ON si.sale_id = s.id
    JOIN products p ON si.product_id = p.id
    WHERE s.business_id = $1 AND s.created_at >= $2 AND s.created_at <= $3
    GROUP BY p.id, p.name, p.barcode
    ORDER BY profit DESC LIMIT 10
  `, [bId, start, end]);

  const revenue = parseFloat(overall[0].revenue);
  const cogs = parseFloat(overall[0].cogs);
  const grossProfit = parseFloat(overall[0].gross_profit);
  const marginPercent = revenue > 0 ? ((grossProfit / revenue) * 100).toFixed(1) : 0;

  res.json({
    summary: { revenue, cogs, grossProfit, marginPercent: parseFloat(marginPercent) },
    topProducts: productMargins.map(r => ({
      name: r.name, barcode: r.barcode, qty: parseFloat(r.qty),
      revenue: parseFloat(r.revenue), cost: parseFloat(r.cost),
      profit: parseFloat(r.profit), marginPercent: parseFloat(r.margin_percent),
    })),
  });
};

// ─── GST Summary (for Filing) ──────────────────────────────────────────────────

exports.gstSummary = async (req, res) => {
  const bId = req.user?.businessId || req.user?.business_id;
  const parsed = dateRangeSchema.safeParse(req.query);
  if (!parsed.success) return res.status(400).json({ error: 'Invalid params' });

  const { start, end } = getDateRange(parsed.data.period, parsed.data.startDate, parsed.data.endDate);

  // Outward supplies (sales invoices)
  const { rows: outward } = await pool.query(`
    SELECT COALESCE(SUM(subtotal), 0) as taxable_value,
           COALESCE(SUM(cgst_amount), 0) as total_cgst,
           COALESCE(SUM(sgst_amount), 0) as total_sgst,
           COALESCE(SUM(igst_amount), 0) as total_igst,
           COALESCE(SUM(total_gst), 0) as total_gst,
           COUNT(*) as invoice_count
    FROM invoices
    WHERE business_id = $1 AND invoice_date >= $2 AND invoice_date <= $3
  `, [bId, start, end]);

  // By GST rate
  const { rows: byRate } = await pool.query(`
    SELECT ii.gst_percent,
           SUM(ii.taxable_amount) as taxable_value,
           SUM(ii.cgst_amount) as cgst,
           SUM(ii.sgst_amount) as sgst,
           SUM(ii.igst_amount) as igst
    FROM invoice_items ii
    JOIN invoices i ON ii.invoice_id = i.id
    WHERE i.business_id = $1 AND i.invoice_date >= $2 AND i.invoice_date <= $3
    GROUP BY ii.gst_percent ORDER BY ii.gst_percent ASC
  `, [bId, start, end]);

  // B2B vs B2C
  const { rows: byType } = await pool.query(`
    SELECT supply_type, COUNT(*) as count, SUM(grand_total) as total
    FROM invoices
    WHERE business_id = $1 AND invoice_date >= $2 AND invoice_date <= $3
    GROUP BY supply_type
  `, [bId, start, end]);

  res.json({
    outward: {
      taxableValue: parseFloat(outward[0].taxable_value),
      totalCgst: parseFloat(outward[0].total_cgst),
      totalSgst: parseFloat(outward[0].total_sgst),
      totalIgst: parseFloat(outward[0].total_igst),
      totalGst: parseFloat(outward[0].total_gst),
      invoiceCount: parseInt(outward[0].invoice_count),
    },
    byRate: byRate.map(r => ({
      gstPercent: parseFloat(r.gst_percent), taxableValue: parseFloat(r.taxable_value),
      cgst: parseFloat(r.cgst), sgst: parseFloat(r.sgst), igst: parseFloat(r.igst),
    })),
    byType: byType.map(r => ({ type: r.supply_type, count: parseInt(r.count), total: parseFloat(r.total) })),
  });
};

// ─── Supplier Performance ──────────────────────────────────────────────────────

exports.supplierPerformance = async (req, res) => {
  const bId = req.user?.businessId || req.user?.business_id;

  const { rows } = await pool.query(`
    SELECT s.id, s.name, s.payment_terms,
           COUNT(po.id) as total_pos,
           COALESCE(SUM(po.grand_total), 0) as total_spend,
           COUNT(CASE WHEN po.status = 'RECEIVED' THEN 1 END) as received_count,
           AVG(CASE WHEN po.received_at IS NOT NULL 
                THEN EXTRACT(EPOCH FROM (po.received_at - po.order_date)) / 86400 END) as avg_delivery_days
    FROM suppliers s
    LEFT JOIN purchase_orders po ON s.id = po.supplier_id
    WHERE s.business_id = $1 AND s.is_active = true
    GROUP BY s.id, s.name, s.payment_terms
    ORDER BY total_spend DESC
  `, [bId]);

  res.json(rows.map(r => ({
    id: r.id, name: r.name, paymentTerms: r.payment_terms,
    totalPOs: parseInt(r.total_pos), totalSpend: parseFloat(r.total_spend),
    receivedCount: parseInt(r.received_count),
    avgDeliveryDays: r.avg_delivery_days ? parseFloat(parseFloat(r.avg_delivery_days).toFixed(1)) : null,
  })));
};
