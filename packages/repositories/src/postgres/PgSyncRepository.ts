import { DbPool, Logger } from '../types';

export class PgSyncRepository {
  constructor(private pool: DbPool, private logger?: Logger) {}

  /**
   * Retrieves all records that have changed since the provided sequence number.
   * Efficiently queries only requested tables using the `seq` index.
   */
  async getChangedRecords(businessId: number, sinceSeq: number, tables: string[]) {
    const results: Record<string, any[]> = {};
    const allowedTables = ['products', 'customers', 'sales']; // Security check

    for (const table of tables) {
      if (!allowedTables.includes(table)) continue;

      // Special handling for sales to include items
      if (table === 'sales') {
        const { rows } = await this.pool.query(
          `SELECT s.*, 
                  json_agg(json_build_object(
                    'product_id', si.product_id,
                    'quantity', si.quantity,
                    'unit_price', si.unit_price,
                    'total_price', si.total_price
                  )) AS items
           FROM sales s
           LEFT JOIN sale_items si ON si.sale_id = s.id
           WHERE s.business_id = $1 AND s.seq > $2
           GROUP BY s.id
           ORDER BY s.seq ASC
           LIMIT 500`,
          [businessId, sinceSeq]
        );
        results[table] = rows;
      } else {
        const { rows } = await this.pool.query(
          `SELECT * FROM ${table} WHERE business_id = $1 AND seq > $2 ORDER BY seq ASC LIMIT 500`,
          [businessId, sinceSeq]
        );
        results[table] = rows;
      }
    }

    return results;
  }

  /**
   * Gets the current global sequence number for the business.
   */
  async getCurrentSequence(businessId: number): Promise<number> {
    const { rows } = await this.pool.query(
      'SELECT sequence_number FROM businesses WHERE id = $1',
      [businessId]
    );
    return rows.length > 0 ? parseInt(rows[0].sequence_number, 10) : 0;
  }

  /**
   * Checks if an idempotency key has already been processed.
   * Returns the previous result if it exists.
   */
  async checkIdempotencyKey(businessId: number, key: string): Promise<any | null> {
    const { rows } = await this.pool.query(
      'SELECT result FROM idempotency_keys WHERE business_id = $1 AND key = $2',
      [businessId, key]
    );
    return rows.length > 0 ? rows[0].result : null;
  }

  /**
   * Records that an idempotency key was successfully processed, storing the result.
   */
  async recordIdempotencyKey(businessId: number, key: string, result: any): Promise<void> {
    await this.pool.query(
      `INSERT INTO idempotency_keys (key, business_id, result) 
       VALUES ($1, $2, $3)
       ON CONFLICT (key) DO UPDATE SET result = EXCLUDED.result`,
      [key, businessId, JSON.stringify(result)]
    );
  }
}
