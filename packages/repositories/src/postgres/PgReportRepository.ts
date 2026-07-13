import { DbPool, ReportRepository, Logger } from '../types';

export class PgReportRepository implements ReportRepository {
  constructor(private pool: DbPool, private logger?: Logger) {}

  async getDailySaleData(businessId: number, sessionId: number): Promise<any> {
    const { rows: sessionRows } = await this.pool.query(
      `SELECT ps.*, u.name as user_name, b.name as business_name
       FROM pos_sessions ps
       JOIN users u ON ps.user_id = u.id
       JOIN businesses b ON ps.business_id = b.id
       WHERE ps.id = $1 AND ps.business_id = $2`,
      [sessionId, businessId]
    );
    if (sessionRows.length === 0) return null;

    const session = sessionRows[0];

    const { rows: sales } = await this.pool.query(
      `SELECT s.*, c.name as customer_name
       FROM sales s
       LEFT JOIN customers c ON s.customer_id = c.id
       WHERE s.session_id = $1
       ORDER BY s.created_at ASC`,
      [sessionId]
    );

    const { rows: itemRows } = await this.pool.query(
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

    const { rows: paymentAgg } = await this.pool.query(
      `SELECT payment_type, COUNT(*) as count, SUM(total) as total
       FROM sales WHERE session_id = $1
       GROUP BY payment_type`,
      [sessionId]
    );

    const { rows: cashIO } = await this.pool.query(
      'SELECT * FROM cash_in_out WHERE session_id = $1 ORDER BY created_at ASC',
      [sessionId]
    );

    return { session, sales, itemRows, paymentAgg, cashIO };
  }
}
