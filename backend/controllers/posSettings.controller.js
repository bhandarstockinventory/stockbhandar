const pool = require('../config/db');

const POSSettingsController = {
  /**
   * GET /api/pos-settings
   * Returns POS settings for the current business.
   * Auto-creates default row if none exists.
   */
  async get(req, res) {
    try {
      let { rows } = await pool.query(
        'SELECT * FROM pos_settings WHERE business_id = $1',
        [req.user.businessId]
      );

      if (rows.length === 0) {
        // Auto-create defaults
        const { rows: created } = await pool.query(
          'INSERT INTO pos_settings (business_id) VALUES ($1) RETURNING *',
          [req.user.businessId]
        );
        return res.json(created[0]);
      }

      res.json(rows[0]);
    } catch (err) {
      console.error('Get POS settings error:', err);
      res.status(500).json({ error: 'Failed to fetch POS settings' });
    }
  },

  /**
   * PUT /api/pos-settings
   * Update POS settings for the current business.
   * Accepts a flat object with any subset of settable fields.
   */
  async update(req, res) {
    try {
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

      // Build dynamic SET clause from allowed fields present in body
      const updates = [];
      const values = [];
      let paramIndex = 1;

      for (const field of allowedFields) {
        if (req.body[field] !== undefined) {
          updates.push(`${field} = $${paramIndex}`);
          values.push(req.body[field]);
          paramIndex++;
        }
      }

      if (updates.length === 0) {
        return res.status(400).json({ error: 'No valid fields to update' });
      }

      updates.push(`updated_at = NOW()`);
      values.push(req.user.businessId);

      const query = `
        UPDATE pos_settings 
        SET ${updates.join(', ')} 
        WHERE business_id = $${paramIndex} 
        RETURNING *
      `;

      const { rows } = await pool.query(query, values);

      if (rows.length === 0) {
        // Row doesn't exist yet — create with defaults then update
        await pool.query('INSERT INTO pos_settings (business_id) VALUES ($1) ON CONFLICT DO NOTHING', [req.user.businessId]);
        const { rows: retryRows } = await pool.query(query, values);
        return res.json(retryRows[0]);
      }

      res.json(rows[0]);
    } catch (err) {
      console.error('Update POS settings error:', err);
      res.status(500).json({ error: 'Failed to update POS settings' });
    }
  },
};

module.exports = POSSettingsController;
