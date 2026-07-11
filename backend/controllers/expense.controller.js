const pool = require('../config/db');
const { z } = require('zod');

const expenseSchema = z.object({
  categoryId: z.number().int().positive().optional().nullable(),
  amount: z.number().positive(),
  description: z.string().optional(),
  paymentMethod: z.enum(['cash', 'upi', 'card', 'bank_transfer', 'other']).optional().default('cash'),
  reference: z.string().optional(),
  expenseDate: z.string().optional(),
});

// ─── Expense Categories ────────────────────────────────────────────────────────

exports.getCategories = async (req, res) => {
  const bId = req.user?.businessId || req.user?.business_id;
  const { rows } = await pool.query(
    `SELECT * FROM expense_categories WHERE business_id = $1 ORDER BY is_default DESC, name ASC`, [bId]
  );
  res.json(rows);
};

exports.createCategory = async (req, res) => {
  const bId = req.user?.businessId || req.user?.business_id;
  const { name, icon, color } = req.body;
  if (!name) return res.status(400).json({ error: 'Name required' });

  try {
    const { rows } = await pool.query(
      `INSERT INTO expense_categories (business_id, name, icon, color) VALUES ($1,$2,$3,$4) RETURNING *`,
      [bId, name, icon || 'credit-card', color || '#6366f1']
    );
    res.status(201).json(rows[0]);
  } catch (e) {
    if (e.code === '23505') return res.status(409).json({ error: 'Category already exists' });
    throw e;
  }
};

// ─── Expenses CRUD ─────────────────────────────────────────────────────────────

exports.createExpense = async (req, res) => {
  const parsed = expenseSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: 'Invalid data', details: parsed.error.flatten() });

  const bId = req.user?.businessId || req.user?.business_id;
  const userId = req.user?.id || req.user?.userId;
  const d = parsed.data;

  const { rows } = await pool.query(
    `INSERT INTO expenses (business_id, category_id, amount, description, payment_method, reference, expense_date, created_by)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8) RETURNING *`,
    [bId, d.categoryId || null, d.amount, d.description || null, d.paymentMethod, d.reference || null,
     d.expenseDate || new Date().toISOString(), userId]
  );
  res.status(201).json(rows[0]);
};

exports.getExpenses = async (req, res) => {
  const bId = req.user?.businessId || req.user?.business_id;
  const { startDate, endDate, categoryId, limit = 50, offset = 0 } = req.query;

  let query = `SELECT e.*, ec.name as category_name, ec.icon as category_icon, ec.color as category_color
               FROM expenses e LEFT JOIN expense_categories ec ON e.category_id = ec.id
               WHERE e.business_id = $1`;
  const params = [bId];
  let idx = 2;

  if (startDate) { query += ` AND e.expense_date >= $${idx}`; params.push(startDate); idx++; }
  if (endDate) { query += ` AND e.expense_date <= $${idx}`; params.push(endDate); idx++; }
  if (categoryId) { query += ` AND e.category_id = $${idx}`; params.push(categoryId); idx++; }

  query += ` ORDER BY e.expense_date DESC LIMIT $${idx} OFFSET $${idx + 1}`;
  params.push(parseInt(limit), parseInt(offset));

  const { rows } = await pool.query(query, params);
  res.json(rows);
};

exports.getExpenseSummary = async (req, res) => {
  const bId = req.user?.businessId || req.user?.business_id;
  const { period = '30d' } = req.query;

  let startDate;
  const now = new Date();
  switch (period) {
    case 'today': startDate = new Date(now.setHours(0,0,0,0)).toISOString(); break;
    case '7d': startDate = new Date(now.getTime() - 7*24*60*60*1000).toISOString(); break;
    case '30d': startDate = new Date(now.getTime() - 30*24*60*60*1000).toISOString(); break;
    case '90d': startDate = new Date(now.getTime() - 90*24*60*60*1000).toISOString(); break;
    default: startDate = new Date(now.getTime() - 30*24*60*60*1000).toISOString();
  }

  // Total expenses
  const { rows: totalRows } = await pool.query(
    `SELECT COALESCE(SUM(amount), 0) as total, COUNT(*) as count FROM expenses WHERE business_id = $1 AND expense_date >= $2`,
    [bId, startDate]
  );

  // By category
  const { rows: byCategory } = await pool.query(
    `SELECT ec.name, ec.icon, ec.color, COALESCE(SUM(e.amount), 0) as total, COUNT(e.id) as count
     FROM expense_categories ec
     LEFT JOIN expenses e ON ec.id = e.category_id AND e.expense_date >= $2
     WHERE ec.business_id = $1
     GROUP BY ec.id, ec.name, ec.icon, ec.color
     ORDER BY total DESC`,
    [bId, startDate]
  );

  // By payment method
  const { rows: byPayment } = await pool.query(
    `SELECT payment_method, SUM(amount) as total, COUNT(*) as count
     FROM expenses WHERE business_id = $1 AND expense_date >= $2
     GROUP BY payment_method ORDER BY total DESC`,
    [bId, startDate]
  );

  // Daily trend
  const { rows: trend } = await pool.query(
    `SELECT DATE(expense_date) as date, SUM(amount) as total
     FROM expenses WHERE business_id = $1 AND expense_date >= $2
     GROUP BY DATE(expense_date) ORDER BY date ASC`,
    [bId, startDate]
  );

  res.json({
    total: parseFloat(totalRows[0].total),
    count: parseInt(totalRows[0].count),
    byCategory: byCategory.map(r => ({ name: r.name, icon: r.icon, color: r.color, total: parseFloat(r.total), count: parseInt(r.count) })),
    byPayment: byPayment.map(r => ({ method: r.payment_method, total: parseFloat(r.total), count: parseInt(r.count) })),
    trend: trend.map(r => ({ date: r.date, total: parseFloat(r.total) })),
  });
};

exports.deleteExpense = async (req, res) => {
  const bId = req.user?.businessId || req.user?.business_id;
  const { rowCount } = await pool.query(
    `DELETE FROM expenses WHERE id = $1 AND business_id = $2`, [req.params.id, bId]
  );
  if (rowCount === 0) return res.status(404).json({ error: 'Expense not found' });
  res.json({ message: 'Deleted' });
};
