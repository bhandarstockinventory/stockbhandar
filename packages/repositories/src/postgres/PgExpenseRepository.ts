import { DbPool, ExpenseRepository, Logger } from '../types';

export class PgExpenseRepository implements ExpenseRepository {
  constructor(private pool: DbPool, private logger?: Logger) {}

  async getCategories(businessId: number): Promise<any[]> {
    const { rows } = await this.pool.query(
      `SELECT * FROM expense_categories WHERE business_id = $1 ORDER BY is_default DESC, name ASC`, [businessId]
    );
    return rows;
  }

  async createCategory(businessId: number, data: any): Promise<any> {
    const { name, icon, color } = data;
    try {
      const { rows } = await this.pool.query(
        `INSERT INTO expense_categories (business_id, name, icon, color) VALUES ($1,$2,$3,$4) RETURNING *`,
        [businessId, name, icon || 'credit-card', color || '#6366f1']
      );
      return rows[0];
    } catch (e: any) {
      if (e.code === '23505') throw new Error('Category already exists');
      throw e;
    }
  }

  async createExpense(businessId: number, userId: number, data: any): Promise<any> {
    const { categoryId, amount, description, paymentMethod, reference, expenseDate } = data;
    const { rows } = await this.pool.query(
      `INSERT INTO expenses (business_id, category_id, amount, description, payment_method, reference, expense_date, created_by)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8) RETURNING *`,
      [businessId, categoryId || null, amount, description || null, paymentMethod, reference || null,
       expenseDate || new Date().toISOString(), userId]
    );
    return rows[0];
  }

  async getExpenses(businessId: number, query: any): Promise<any[]> {
    const { startDate, endDate, categoryId, limit = 50, offset = 0 } = query;

    let sql = `SELECT e.*, ec.name as category_name, ec.icon as category_icon, ec.color as category_color
               FROM expenses e LEFT JOIN expense_categories ec ON e.category_id = ec.id
               WHERE e.business_id = $1`;
    const params: any[] = [businessId];
    let idx = 2;

    if (startDate) { sql += ` AND e.expense_date >= $${idx}`; params.push(startDate); idx++; }
    if (endDate) { sql += ` AND e.expense_date <= $${idx}`; params.push(endDate); idx++; }
    if (categoryId) { sql += ` AND e.category_id = $${idx}`; params.push(categoryId); idx++; }

    sql += ` ORDER BY e.expense_date DESC LIMIT $${idx} OFFSET $${idx + 1}`;
    params.push(limit, offset);

    const { rows } = await this.pool.query(sql, params);
    return rows;
  }

  async getExpenseSummary(businessId: number, period: string = '30d'): Promise<any> {
    let startDate: string;
    const now = new Date();
    switch (period) {
      case 'today': startDate = new Date(now.setHours(0,0,0,0)).toISOString(); break;
      case '7d': startDate = new Date(now.getTime() - 7*24*60*60*1000).toISOString(); break;
      case '30d': startDate = new Date(now.getTime() - 30*24*60*60*1000).toISOString(); break;
      case '90d': startDate = new Date(now.getTime() - 90*24*60*60*1000).toISOString(); break;
      default: startDate = new Date(now.getTime() - 30*24*60*60*1000).toISOString();
    }

    // Total expenses
    const { rows: totalRows } = await this.pool.query(
      `SELECT COALESCE(SUM(amount), 0) as total, COUNT(*) as count FROM expenses WHERE business_id = $1 AND expense_date >= $2`,
      [businessId, startDate]
    );

    // By category
    const { rows: byCategory } = await this.pool.query(
      `SELECT ec.name, ec.icon, ec.color, COALESCE(SUM(e.amount), 0) as total, COUNT(e.id) as count
       FROM expense_categories ec
       LEFT JOIN expenses e ON ec.id = e.category_id AND e.expense_date >= $2
       WHERE ec.business_id = $1
       GROUP BY ec.id, ec.name, ec.icon, ec.color
       ORDER BY total DESC`,
      [businessId, startDate]
    );

    // By payment method
    const { rows: byPayment } = await this.pool.query(
      `SELECT payment_method, SUM(amount) as total, COUNT(*) as count
       FROM expenses WHERE business_id = $1 AND expense_date >= $2
       GROUP BY payment_method ORDER BY total DESC`,
      [businessId, startDate]
    );

    // Daily trend
    const { rows: trend } = await this.pool.query(
      `SELECT DATE(expense_date) as date, SUM(amount) as total
       FROM expenses WHERE business_id = $1 AND expense_date >= $2
       GROUP BY DATE(expense_date) ORDER BY date ASC`,
      [businessId, startDate]
    );

    return {
      total: parseFloat(totalRows[0].total),
      count: parseInt(totalRows[0].count),
      byCategory: byCategory.map(r => ({ name: r.name, icon: r.icon, color: r.color, total: parseFloat(r.total), count: parseInt(r.count) })),
      byPayment: byPayment.map(r => ({ method: r.payment_method, total: parseFloat(r.total), count: parseInt(r.count) })),
      trend: trend.map(r => ({ date: r.date, total: parseFloat(r.total) })),
    };
  }

  async deleteExpense(id: number, businessId: number): Promise<boolean> {
    const { rowCount } = await this.pool.query(
      `DELETE FROM expenses WHERE id = $1 AND business_id = $2`, [id, businessId]
    );
    return rowCount > 0;
  }
}
