const pool = require('../config/db');
const SubscriptionModel = require('../models/subscription.model');

const SettingsController = {
  async getBusinessProfile(req, res) {
    try {
      const { rows } = await pool.query(
        'SELECT name, address, city, state, pincode, pan_number, owner_name, phone, email, logo_url, currency, tax_label, upi_id FROM businesses WHERE id = $1',
        [req.user.businessId]
      );
      if (!rows[0]) return res.status(404).json({ error: 'Business not found' });
      res.json(rows[0]);
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: 'Failed to fetch business profile' });
    }
  },

  async updateBusinessProfile(req, res) {
    try {
      const { name, address, city, state, pincode, panNumber, ownerName, phone, email, currency, taxLabel, upiId } = req.body;
      const { rows } = await pool.query(
        `UPDATE businesses 
         SET name = $1, address = $2, city = $3, state = $4, pincode = $5, pan_number = $6, owner_name = $7, phone = $8, email = $9, currency = $10, tax_label = $11, upi_id = $12
         WHERE id = $13 RETURNING *`,
        [name, address, city, state, pincode, panNumber, ownerName, phone, email, currency || 'INR', taxLabel || 'GST', upiId || null, req.user.businessId]
      );
      res.json(rows[0]);
    } catch(err) {
      console.error(err);
      res.status(500).json({ error: 'Failed to update business profile' });
    }
  },

  async getSubscriptionDetails(req, res) {
    try {
      const sub = await SubscriptionModel.getActiveSubscription(req.user.businessId);
      const modules = await SubscriptionModel.getEnabledModules(req.user.businessId);
      res.json({ subscription: sub, modules });
    } catch(err) {
      console.error(err);
      res.status(500).json({ error: 'Failed to fetch subscription details' });
    }
  }
};

module.exports = SettingsController;
