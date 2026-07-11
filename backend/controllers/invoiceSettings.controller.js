const pool = require('../config/db');

// ─── Get Invoice Settings ──────────────────────────────────────────────────────

exports.getInvoiceSettings = async (req, res) => {
  const bId = req.user?.businessId || req.user?.business_id;
  
  // Upsert — create default if not exists
  const { rows } = await pool.query(
    `INSERT INTO invoice_settings (business_id) VALUES ($1)
     ON CONFLICT (business_id) DO NOTHING
     RETURNING *`, [bId]
  );

  if (rows.length > 0) return res.json(rows[0]);

  // Already exists, fetch
  const { rows: existing } = await pool.query(
    `SELECT * FROM invoice_settings WHERE business_id = $1`, [bId]
  );
  res.json(existing[0] || {});
};

// ─── Update Invoice Settings ───────────────────────────────────────────────────

exports.updateInvoiceSettings = async (req, res) => {
  const bId = req.user?.businessId || req.user?.business_id;
  const d = req.body;

  // Build dynamic SET clause from allowed fields
  const allowedFields = [
    'theme_template', 'theme_color', 'auto_luxury_theme',
    'show_party_balance', 'enable_free_item_qty', 'show_item_description',
    'show_alternate_unit', 'show_phone_number', 'show_time_on_invoice', 'show_price_history',
    'industry_type', 'show_po_number', 'show_eway_bill', 'show_vehicle_number',
    'custom_invoice_fields',
    'show_billing_address', 'show_shipping_address', 'show_party_gstin',
    'show_price_column', 'show_quantity_column', 'show_batch_no',
    'show_exp_date', 'show_mfg_date', 'custom_item_columns',
    'bank_account_name', 'bank_account_number', 'bank_ifsc', 'bank_name',
    'terms_and_conditions', 'notes_default', 'invoice_prefix'
  ];

  const updates = [];
  const values = [bId];
  let idx = 2;

  for (const field of allowedFields) {
    // Convert camelCase keys from frontend to snake_case DB columns
    const camelKey = field.replace(/_([a-z])/g, (_, c) => c.toUpperCase());
    if (d[camelKey] !== undefined || d[field] !== undefined) {
      const val = d[camelKey] !== undefined ? d[camelKey] : d[field];
      updates.push(`${field} = $${idx}`);
      values.push(typeof val === 'object' ? JSON.stringify(val) : val);
      idx++;
    }
  }

  if (updates.length === 0) return res.status(400).json({ error: 'No valid fields to update' });

  updates.push(`updated_at = NOW()`);

  const { rows } = await pool.query(
    `UPDATE invoice_settings SET ${updates.join(', ')} WHERE business_id = $1 RETURNING *`,
    values
  );

  if (rows.length === 0) {
    // Doesn't exist yet — insert then update
    await pool.query(`INSERT INTO invoice_settings (business_id) VALUES ($1) ON CONFLICT DO NOTHING`, [bId]);
    const { rows: r2 } = await pool.query(
      `UPDATE invoice_settings SET ${updates.join(', ')} WHERE business_id = $1 RETURNING *`, values
    );
    return res.json(r2[0]);
  }

  res.json(rows[0]);
};
