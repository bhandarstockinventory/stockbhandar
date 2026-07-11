const pool = require('../config/db');

const ProductSettingsController = {
  /**
   * GET /api/product-settings
   * Returns product settings for the current business.
   * Auto-creates default row if none exists.
   */
  async get(req, res) {
    try {
      let { rows } = await pool.query(
        'SELECT * FROM product_settings WHERE business_id = $1',
        [req.user.businessId]
      );

      if (rows.length === 0) {
        const { rows: created } = await pool.query(
          'INSERT INTO product_settings (business_id) VALUES ($1) RETURNING *',
          [req.user.businessId]
        );
        return res.json(created[0]);
      }

      res.json(rows[0]);
    } catch (err) {
      console.error('Get product settings error:', err);
      res.status(500).json({ error: 'Failed to fetch product settings' });
    }
  },

  /**
   * PUT /api/product-settings
   * Update product settings for the current business.
   */
  async update(req, res) {
    try {
      const allowedFields = [
        'default_category', 'default_gst_percent', 'default_unit',
        'default_low_stock_threshold', 'track_inventory_default',
        'auto_enable_fractions', 'show_cost_in_list', 'show_margin_in_list',
        'default_list_view', 'products_per_page',
        'auto_generate_barcode', 'barcode_format', 'label_size',
        'include_mrp_on_label', 'include_store_on_label',
      ];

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

      // Upsert: try update, fall back to insert
      const query = `
        UPDATE product_settings
        SET ${updates.join(', ')}
        WHERE business_id = $${paramIndex}
        RETURNING *
      `;

      const { rows } = await pool.query(query, values);

      if (rows.length === 0) {
        await pool.query(
          'INSERT INTO product_settings (business_id) VALUES ($1) ON CONFLICT DO NOTHING',
          [req.user.businessId]
        );
        const { rows: retryRows } = await pool.query(query, values);
        return res.json(retryRows[0]);
      }

      res.json(rows[0]);
    } catch (err) {
      console.error('Update product settings error:', err);
      res.status(500).json({ error: 'Failed to update product settings' });
    }
  },

  // ═══════════════════════════════════════════════════════════════════
  // Custom Units Management
  // ═══════════════════════════════════════════════════════════════════

  /**
   * GET /api/product-settings/custom-units
   */
  async getCustomUnits(req, res) {
    try {
      const { rows } = await pool.query(
        'SELECT * FROM custom_units WHERE business_id = $1 ORDER BY group_name, label',
        [req.user.businessId]
      );
      res.json(rows);
    } catch (err) {
      console.error('Get custom units error:', err);
      res.status(500).json({ error: 'Failed to fetch custom units' });
    }
  },

  /**
   * POST /api/product-settings/custom-units
   * Body: { groupName, key, label, factor }
   */
  async createCustomUnit(req, res) {
    try {
      const { groupName, key, label, factor } = req.body;

      if (!groupName || !key || !label || factor === undefined) {
        return res.status(400).json({ error: 'groupName, key, label, and factor are required.' });
      }

      if (!['weight', 'volume', 'length', 'count'].includes(groupName)) {
        return res.status(400).json({ error: 'groupName must be weight, volume, length, or count.' });
      }

      if (parseFloat(factor) <= 0) {
        return res.status(400).json({ error: 'factor must be a positive number.' });
      }

      const { rows } = await pool.query(
        `INSERT INTO custom_units (business_id, group_name, key, label, factor)
         VALUES ($1, $2, $3, $4, $5)
         RETURNING *`,
        [req.user.businessId, groupName, key.toLowerCase().replace(/\s+/g, '_'), label, parseFloat(factor)]
      );

      res.status(201).json(rows[0]);
    } catch (err) {
      if (err.code === '23505') {
        return res.status(409).json({ error: `A unit with key "${req.body.key}" already exists.` });
      }
      console.error('Create custom unit error:', err);
      res.status(500).json({ error: 'Failed to create custom unit' });
    }
  },

  /**
   * PUT /api/product-settings/custom-units/:id
   * Body: { label?, factor? }
   */
  async updateCustomUnit(req, res) {
    try {
      const { label, factor } = req.body;
      const updates = [];
      const values = [];
      let paramIndex = 1;

      if (label !== undefined) {
        updates.push(`label = $${paramIndex++}`);
        values.push(label);
      }
      if (factor !== undefined) {
        if (parseFloat(factor) <= 0) {
          return res.status(400).json({ error: 'factor must be a positive number.' });
        }
        updates.push(`factor = $${paramIndex++}`);
        values.push(parseFloat(factor));
      }

      if (updates.length === 0) {
        return res.status(400).json({ error: 'No valid fields to update' });
      }

      values.push(req.params.id, req.user.businessId);

      const { rows } = await pool.query(
        `UPDATE custom_units SET ${updates.join(', ')} WHERE id = $${paramIndex} AND business_id = $${paramIndex + 1} RETURNING *`,
        values
      );

      if (rows.length === 0) {
        return res.status(404).json({ error: 'Custom unit not found.' });
      }

      res.json(rows[0]);
    } catch (err) {
      console.error('Update custom unit error:', err);
      res.status(500).json({ error: 'Failed to update custom unit' });
    }
  },

  /**
   * DELETE /api/product-settings/custom-units/:id
   */
  async deleteCustomUnit(req, res) {
    try {
      const { rowCount } = await pool.query(
        'DELETE FROM custom_units WHERE id = $1 AND business_id = $2',
        [req.params.id, req.user.businessId]
      );

      if (rowCount === 0) {
        return res.status(404).json({ error: 'Custom unit not found.' });
      }

      res.json({ message: 'Custom unit deleted successfully.' });
    } catch (err) {
      console.error('Delete custom unit error:', err);
      res.status(500).json({ error: 'Failed to delete custom unit' });
    }
  },

  // ═══════════════════════════════════════════════════════════════════
  // Category Management
  // ═══════════════════════════════════════════════════════════════════

  /**
   * PUT /api/product-settings/categories/:name
   * Body: { newName }
   * Renames a category across all products.
   */
  async renameCategory(req, res) {
    try {
      const { newName } = req.body;
      const oldName = decodeURIComponent(req.params.name);

      if (!newName) return res.status(400).json({ error: 'newName is required.' });

      const { rowCount } = await pool.query(
        `UPDATE products SET category = $1, updated_at = NOW() WHERE business_id = $2 AND category = $3`,
        [newName, req.user.businessId, oldName]
      );

      res.json({ message: `Renamed "${oldName}" to "${newName}" across ${rowCount} products.`, count: rowCount });
    } catch (err) {
      console.error('Rename category error:', err);
      res.status(500).json({ error: 'Failed to rename category' });
    }
  },

  /**
   * DELETE /api/product-settings/categories/:name
   * Reassigns all products in this category to "General".
   */
  async deleteCategory(req, res) {
    try {
      const categoryName = decodeURIComponent(req.params.name);

      if (categoryName === 'General') {
        return res.status(400).json({ error: 'Cannot delete the "General" category.' });
      }

      const { rowCount } = await pool.query(
        `UPDATE products SET category = 'General', updated_at = NOW() WHERE business_id = $1 AND category = $2`,
        [req.user.businessId, categoryName]
      );

      res.json({ message: `Deleted "${categoryName}" and reassigned ${rowCount} products to "General".`, count: rowCount });
    } catch (err) {
      console.error('Delete category error:', err);
      res.status(500).json({ error: 'Failed to delete category' });
    }
  },
};

module.exports = ProductSettingsController;
