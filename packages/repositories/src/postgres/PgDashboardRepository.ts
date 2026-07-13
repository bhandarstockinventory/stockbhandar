import { DbPool, Logger } from '../types';

export class PgDashboardRepository {
  constructor(private pool: DbPool, private logger?: Logger) {}

  async getDashboard(businessId: number) {
    const { rows: salesRows } = await this.pool.query(
      `SELECT COALESCE(SUM(total), 0) AS today_sales, COUNT(*) AS today_orders
       FROM sales
       WHERE business_id = $1 AND created_at >= CURRENT_DATE`,
      [businessId]
    );

    const { rows: profitRows } = await this.pool.query(
      `SELECT COALESCE(SUM(si.quantity * (si.unit_price - p.cost_price)), 0) AS today_profit
       FROM sale_items si
       JOIN sales s ON si.sale_id = s.id
       JOIN products p ON si.product_id = p.id
       WHERE s.business_id = $1 AND s.created_at >= CURRENT_DATE`,
      [businessId]
    );

    const { rows: lowStockRows } = await this.pool.query(
      `SELECT COUNT(*) AS low_stock_count
       FROM products
       WHERE business_id = $1 AND stock <= low_stock_threshold`,
      [businessId]
    );

    const { rows: topProducts } = await this.pool.query(
      `SELECT p.id, p.name, p.barcode, SUM(si.quantity) AS total_sold, SUM(si.total_price) AS total_revenue
       FROM sale_items si
       JOIN sales s ON si.sale_id = s.id
       JOIN products p ON si.product_id = p.id
       WHERE s.business_id = $1 AND s.created_at >= NOW() - INTERVAL '30 days'
       GROUP BY p.id, p.name, p.barcode
       ORDER BY total_sold DESC
       LIMIT 5`,
      [businessId]
    );

    return {
      todaySales: parseFloat(salesRows[0].today_sales),
      todayOrders: parseInt(salesRows[0].today_orders),
      todayProfit: parseFloat(profitRows[0].today_profit),
      lowStockCount: parseInt(lowStockRows[0].low_stock_count),
      topProducts,
    };
  }
}
