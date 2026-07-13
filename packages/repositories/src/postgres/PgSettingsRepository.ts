import { DbPool, SettingsRepository, Logger } from '../types';

export class PgSettingsRepository implements SettingsRepository {
  constructor(private pool: DbPool, private logger?: Logger) {}

  async getBusinessProfile(businessId: number): Promise<any> {
    const { rows } = await this.pool.query(
      'SELECT name, address, city, state, pincode, pan_number, owner_name, phone, email, logo_url, currency, tax_label, upi_id FROM businesses WHERE id = $1',
      [businessId]
    );
    return rows[0] || null;
  }

  async updateBusinessProfile(businessId: number, data: any): Promise<any> {
    const { name, address, city, state, pincode, panNumber, ownerName, phone, email, currency, taxLabel, upiId } = data;
    const { rows } = await this.pool.query(
      `UPDATE businesses 
       SET name = $1, address = $2, city = $3, state = $4, pincode = $5, pan_number = $6, owner_name = $7, phone = $8, email = $9, currency = $10, tax_label = $11, upi_id = $12
       WHERE id = $13 RETURNING *`,
      [name, address, city, state, pincode, panNumber, ownerName, phone, email, currency || 'INR', taxLabel || 'GST', upiId || null, businessId]
    );
    return rows[0] || null;
  }

  async getSubscriptionDetails(businessId: number): Promise<any> {
    // In a real implementation this might join a subscription table. For now, basic struct.
    const { rows } = await this.pool.query(`SELECT plan, status, end_date FROM subscriptions WHERE business_id = $1 AND is_active = true ORDER BY end_date DESC LIMIT 1`, [businessId]);
    return { subscription: rows[0] || null, modules: [] }; 
  }

  async getPosSettings(businessId: number): Promise<any> {
    let { rows } = await this.pool.query('SELECT * FROM pos_settings WHERE business_id = $1', [businessId]);
    if (rows.length === 0) {
      const { rows: created } = await this.pool.query('INSERT INTO pos_settings (business_id) VALUES ($1) RETURNING *', [businessId]);
      return created[0];
    }
    return rows[0];
  }

  async updatePosSettings(businessId: number, data: any): Promise<any> {
    const allowedFields = [
      'receipt_language', 'receipt_second_language', 'show_gst_on_receipt',
      'show_hsn_on_receipt', 'show_mrp_on_receipt', 'show_savings_on_receipt',
      'receipt_footer_text', 'receipt_header_text',
      'gst_inclusive_pricing', 'auto_detect_supply_type', 'default_gst_slab',
      'enable_mrp_mode', 'show_discount_on_receipt', 'allow_below_cost_sale',
      'enable_loose_billing', 'default_unit', 'enable_tare_weight',
      'enable_upi_payment', 'enable_credit_payment', 'enable_cheque_payment',
      'track_cash_denominations',
      'fssai_license', 'drug_license', 'show_fssai_on_receipt', 'show_drug_license_on_receipt',
      'auto_print_receipt', 'sound_on_scan', 'require_customer_for_credit',
      'enable_hold_sale', 'max_discount_percent',
      'whatsapp_receipt_auto', 'whatsapp_daily_summary', 'owner_whatsapp_number',
    ];

    const updates: string[] = [];
    const values: any[] = [];
    let paramIndex = 1;

    for (const field of allowedFields) {
      if (data[field] !== undefined) {
        updates.push(`${field} = $${paramIndex}`);
        values.push(data[field]);
        paramIndex++;
      }
    }

    if (updates.length === 0) return this.getPosSettings(businessId);

    updates.push(`updated_at = NOW()`);
    values.push(businessId);

    const query = `UPDATE pos_settings SET ${updates.join(', ')} WHERE business_id = $${paramIndex} RETURNING *`;
    const { rows } = await this.pool.query(query, values);

    if (rows.length === 0) {
      await this.pool.query('INSERT INTO pos_settings (business_id) VALUES ($1) ON CONFLICT DO NOTHING', [businessId]);
      const { rows: retryRows } = await this.pool.query(query, values);
      return retryRows[0];
    }
    return rows[0];
  }

  async getProductSettings(businessId: number): Promise<any> {
    let { rows } = await this.pool.query('SELECT * FROM product_settings WHERE business_id = $1', [businessId]);
    if (rows.length === 0) {
      const { rows: created } = await this.pool.query('INSERT INTO product_settings (business_id) VALUES ($1) RETURNING *', [businessId]);
      return created[0];
    }
    return rows[0];
  }

  async updateProductSettings(businessId: number, data: any): Promise<any> {
    // Similar dynamic update for product settings
    const keys = Object.keys(data).filter(k => k !== 'business_id' && k !== 'id');
    if (keys.length === 0) return this.getProductSettings(businessId);

    const updates = keys.map((k, i) => `${k} = $${i + 1}`);
    const values = keys.map(k => data[k]);
    values.push(businessId);

    const query = `UPDATE product_settings SET ${updates.join(', ')} WHERE business_id = $${values.length} RETURNING *`;
    const { rows } = await this.pool.query(query, values);
    
    if (rows.length === 0) {
      await this.pool.query('INSERT INTO product_settings (business_id) VALUES ($1) ON CONFLICT DO NOTHING', [businessId]);
      const { rows: retryRows } = await this.pool.query(query, values);
      return retryRows[0];
    }
    return rows[0];
  }

  async getInvoiceSettings(businessId: number): Promise<any> {
    let { rows } = await this.pool.query('SELECT * FROM invoice_settings WHERE business_id = $1', [businessId]);
    if (rows.length === 0) {
      const { rows: created } = await this.pool.query('INSERT INTO invoice_settings (business_id) VALUES ($1) RETURNING *', [businessId]);
      return created[0];
    }
    return rows[0];
  }

  async updateInvoiceSettings(businessId: number, data: any): Promise<any> {
    const keys = Object.keys(data).filter(k => k !== 'business_id' && k !== 'id');
    if (keys.length === 0) return this.getInvoiceSettings(businessId);

    const updates = keys.map((k, i) => `${k} = $${i + 1}`);
    const values = keys.map(k => data[k]);
    values.push(businessId);

    const query = `UPDATE invoice_settings SET ${updates.join(', ')} WHERE business_id = $${values.length} RETURNING *`;
    const { rows } = await this.pool.query(query, values);
    
    if (rows.length === 0) {
      await this.pool.query('INSERT INTO invoice_settings (business_id) VALUES ($1) ON CONFLICT DO NOTHING', [businessId]);
      const { rows: retryRows } = await this.pool.query(query, values);
      return retryRows[0];
    }
    return rows[0];
  }
}
