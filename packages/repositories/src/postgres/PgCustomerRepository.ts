import { DbPool } from '../types';

export class PgCustomerRepository {
  constructor(private pool: DbPool) {}

  async create(data: { businessId: number; name: string; phone?: string | null; email?: string | null }) {
    const { rows } = await this.pool.query(
      `INSERT INTO customers (business_id, name, phone, email)
       VALUES ($1, $2, $3, $4) RETURNING *`,
      [data.businessId, data.name, data.phone || null, data.email || null]
    );
    return rows[0];
  }

  async getAll(businessId: number) {
    const { rows } = await this.pool.query(
      `SELECT * FROM customers WHERE business_id = $1 ORDER BY total_due DESC, name ASC`,
      [businessId]
    );
    return rows;
  }

  async recordPayment(data: { businessId: number; customerId: number; amount: number }) {
    const { rows } = await this.pool.query(
      `UPDATE customers SET total_due = total_due - $1
       WHERE id = $2 AND business_id = $3 RETURNING *`,
      [data.amount, data.customerId, data.businessId]
    );
    return rows[0];
  }

  async getOrders(businessId: number, customerId: number) {
    const { rows } = await this.pool.query(
      `SELECT s.id, s.total, s.payment_type, s.status, s.created_at,
              json_agg(json_build_object(
                'product_name', COALESCE(p.name, 'Deleted Product'),
                'quantity', si.quantity,
                'price', si.unit_price
              )) AS items
       FROM sales s
       LEFT JOIN sale_items si ON si.sale_id = s.id
       LEFT JOIN products p ON p.id = si.product_id
       WHERE s.business_id = $1 AND s.customer_id = $2
       GROUP BY s.id
       ORDER BY s.created_at DESC
       LIMIT 50`,
      [businessId, customerId]
    );
    return rows;
  }

  /**
   * Update customer total_due — used by CRMOnSaleCompleted handler.
   */
  async updateDue(customerId: number, businessId: number, amount: number): Promise<void> {
    await this.pool.query(
      `UPDATE customers SET total_due = total_due + $1 WHERE id = $2 AND business_id = $3`,
      [amount, customerId, businessId]
    );
  }
}
