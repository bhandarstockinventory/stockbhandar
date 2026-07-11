import { DbPool } from '../types';

export class PgSaleRepository {
  constructor(private pool: DbPool) {}

  async createSale(data: {
    businessId: number; userId: number; sessionId: number;
    customerId?: number | null; items: { productId: number; quantity: number; unitPrice?: number }[];
    discountAmount?: number; paymentType?: string;
  }) {
    const client = await this.pool.connect();
    try {
      await client.query('BEGIN');

      let subtotal = 0;
      let totalGst = 0;
      const resolvedItems: any[] = [];

      for (const item of data.items) {
        const { rows } = await client.query(
          'SELECT id, price, cost_price, gst_percent, stock, name FROM products WHERE id = $1 AND business_id = $2',
          [item.productId, data.businessId]
        );
        if (rows.length === 0) throw new Error(`Product ID ${item.productId} not found.`);

        const product = rows[0];
        if (product.stock < item.quantity) {
          throw new Error(`Insufficient stock for "${product.name}". Available: ${product.stock}`);
        }

        const activeUnitPrice = item.unitPrice !== undefined ? parseFloat(String(item.unitPrice)) : parseFloat(product.price);
        const lineTotal = activeUnitPrice * item.quantity;
        const lineGst = lineTotal * (parseFloat(product.gst_percent) / 100);
        subtotal += lineTotal;
        totalGst += lineGst;

        resolvedItems.push({
          productId: product.id,
          quantity: item.quantity,
          unitPrice: activeUnitPrice,
          totalPrice: lineTotal,
        });
      }

      const discountAmount = data.discountAmount || 0;
      const paymentType = data.paymentType || 'cash';
      const total = subtotal + totalGst - discountAmount;
      const status = paymentType === 'Customer Account' ? 'CREDIT' : 'PAID';

      const { rows: saleRows } = await client.query(
        `INSERT INTO sales (business_id, user_id, session_id, customer_id, status, subtotal, discount_amount, gst_amount, total, payment_type)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10) RETURNING *`,
        [data.businessId, data.userId, data.sessionId, data.customerId || null, status, subtotal, discountAmount, totalGst, total, paymentType]
      );
      const sale = saleRows[0];

      // NOTE: Customer total_due update REMOVED — now handled by CRMOnSaleCompleted event handler
      // NOTE: Stock deduction + inventory_logs REMOVED — now handled by InventoryOnSaleCompleted event handler

      for (const item of resolvedItems) {
        await client.query(
          `INSERT INTO sale_items (sale_id, product_id, quantity, unit_price, total_price)
           VALUES ($1, $2, $3, $4, $5)`,
          [sale.id, item.productId, item.quantity, item.unitPrice, item.totalPrice]
        );
      }

      await client.query('COMMIT');
      return { ...sale, items: resolvedItems };
    } catch (err) {
      await client.query('ROLLBACK');
      throw err;
    } finally {
      client.release();
    }
  }

  async findAll(businessId: number, options: { startDate?: string; endDate?: string; limit?: number; offset?: number } = {}) {
    let query = 'SELECT * FROM sales WHERE business_id = $1';
    const params: any[] = [businessId];
    let paramIndex = 2;

    if (options.startDate) {
      query += ` AND created_at >= $${paramIndex}`;
      params.push(options.startDate);
      paramIndex++;
    }
    if (options.endDate) {
      query += ` AND created_at <= $${paramIndex}`;
      params.push(options.endDate);
      paramIndex++;
    }

    query += ` ORDER BY created_at DESC LIMIT $${paramIndex} OFFSET $${paramIndex + 1}`;
    params.push(options.limit || 50, options.offset || 0);

    const { rows } = await this.pool.query(query, params);
    return rows;
  }

  async findById(id: number, businessId: number) {
    const { rows: saleRows } = await this.pool.query(
      'SELECT * FROM sales WHERE id = $1 AND business_id = $2', [id, businessId]
    );
    if (saleRows.length === 0) return null;

    const { rows: itemRows } = await this.pool.query(
      `SELECT si.*, p.name AS product_name, p.barcode
       FROM sale_items si JOIN products p ON si.product_id = p.id
       WHERE si.sale_id = $1`,
      [id]
    );
    return { ...saleRows[0], items: itemRows };
  }
}
