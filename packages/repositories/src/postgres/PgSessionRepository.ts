import { DbPool, Logger } from '../types';

export class PgSessionRepository {
  constructor(private pool: DbPool, private logger?: Logger) {}

  async create(data: { businessId: number; userId: number; openingCash?: number }) {
    const { rows } = await this.pool.query(
      `INSERT INTO pos_sessions (business_id, user_id, status, opening_cash, opened_at)
       VALUES ($1, $2, 'OPEN', $3, NOW())
       RETURNING *`,
      [data.businessId, data.userId, data.openingCash || 0]
    );
    return rows[0];
  }

  async getActiveSession(businessId: number, userId: number) {
    const { rows } = await this.pool.query(
      `SELECT * FROM pos_sessions
       WHERE business_id = $1 AND user_id = $2 AND status = 'OPEN'
       ORDER BY opened_at DESC
       LIMIT 1`,
      [businessId, userId]
    );
    return rows[0] || null;
  }

  async getSessionSummary(sessionId: number) {
    const { rows: sessionRows } = await this.pool.query(
      'SELECT * FROM pos_sessions WHERE id = $1', [sessionId]
    );
    if (sessionRows.length === 0) return null;
    const session = sessionRows[0];

    const { rows: salesAgg } = await this.pool.query(
      `SELECT
          COUNT(*) as total_orders,
          COALESCE(SUM(total), 0) as grand_total,
          COALESCE(SUM(CASE WHEN payment_type = 'cash' THEN total ELSE 0 END), 0) as cash_total,
          COALESCE(SUM(CASE WHEN payment_type = 'card' THEN total ELSE 0 END), 0) as card_total,
          COALESCE(SUM(CASE WHEN payment_type = 'Customer Account' THEN total ELSE 0 END), 0) as credit_total,
          COALESCE(SUM(discount_amount), 0) as total_discounts,
          COALESCE(SUM(gst_amount), 0) as total_tax
        FROM sales WHERE session_id = $1`,
      [sessionId]
    );

    const { rows: cashIO } = await this.pool.query(
      `SELECT
          COALESCE(SUM(CASE WHEN type = 'IN' THEN amount ELSE 0 END), 0) as cash_in,
          COALESCE(SUM(CASE WHEN type = 'OUT' THEN amount ELSE 0 END), 0) as cash_out
        FROM cash_in_out WHERE session_id = $1`,
      [sessionId]
    );

    const agg = salesAgg[0];
    const io = cashIO[0];
    const openingCash = parseFloat(session.opening_cash) || 0;
    const cashSales = parseFloat(agg.cash_total);
    const cashIn = parseFloat(io.cash_in);
    const cashOut = parseFloat(io.cash_out);
    const expectedCash = openingCash + cashSales + cashIn - cashOut;

    return {
      session,
      totalOrders: parseInt(agg.total_orders),
      grandTotal: parseFloat(agg.grand_total),
      cashTotal: cashSales,
      cardTotal: parseFloat(agg.card_total),
      creditTotal: parseFloat(agg.credit_total),
      totalDiscounts: parseFloat(agg.total_discounts),
      totalTax: parseFloat(agg.total_tax),
      cashIn, cashOut, openingCash, expectedCash,
    };
  }

  async recordCashIO(data: { sessionId: number; businessId: number; type: string; amount: number; reason?: string }) {
    const { rows } = await this.pool.query(
      `INSERT INTO cash_in_out (session_id, business_id, type, amount, reason)
       VALUES ($1, $2, $3, $4, $5) RETURNING *`,
      [data.sessionId, data.businessId, data.type, data.amount, data.reason || 'Manual']
    );
    return rows[0];
  }

  async getCashIOHistory(sessionId: number) {
    const { rows } = await this.pool.query(
      'SELECT * FROM cash_in_out WHERE session_id = $1 ORDER BY created_at DESC',
      [sessionId]
    );
    return rows;
  }

  async calculateExpectedCash(sessionId: number, openingCash: number) {
    const { rows } = await this.pool.query(
      `SELECT SUM(total) as cash_sales FROM sales WHERE session_id = $1 AND payment_type = 'cash'`,
      [sessionId]
    );
    const { rows: ioRows } = await this.pool.query(
      `SELECT
          COALESCE(SUM(CASE WHEN type = 'IN' THEN amount ELSE 0 END), 0) as cash_in,
          COALESCE(SUM(CASE WHEN type = 'OUT' THEN amount ELSE 0 END), 0) as cash_out
        FROM cash_in_out WHERE session_id = $1`,
      [sessionId]
    );
    const cashSales = parseFloat(rows[0].cash_sales) || 0;
    const cashIn = parseFloat(ioRows[0].cash_in) || 0;
    const cashOut = parseFloat(ioRows[0].cash_out) || 0;
    return parseFloat(String(openingCash)) + cashSales + cashIn - cashOut;
  }

  async closeSession(sessionId: number, businessId: number, closingCash: number, expectedCash: number, closingNote?: string) {
    const { rows } = await this.pool.query(
      `UPDATE pos_sessions
       SET status = 'CLOSED', closing_cash = $1, expected_cash = $2, closed_at = NOW()
       WHERE id = $3 AND business_id = $4 AND status = 'OPEN'
       RETURNING *`,
      [closingCash, expectedCash, sessionId, businessId]
    );
    return rows[0] || null;
  }
}
