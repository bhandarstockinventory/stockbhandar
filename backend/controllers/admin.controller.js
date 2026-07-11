const pool = require('../config/db');
const SubscriptionModel = require('../models/subscription.model');

const AdminController = {
  async getBusinesses(req, res) {
    try {
      const { rows } = await pool.query(`
        SELECT DISTINCT ON (b.id) b.*, 
               u.name as owner_name_real, u.phone as owner_phone,
               s.status as sub_status, p.name as plan_name, s.expires_at
        FROM businesses b
        LEFT JOIN users u ON u.business_id = b.id AND u.role NOT IN ('super_admin')
        LEFT JOIN business_subscriptions s ON s.business_id = b.id
        LEFT JOIN plans p ON s.plan_id = p.id
        ORDER BY b.id, b.created_at DESC
        LIMIT 500
      `);
      
      const SubscriptionModel = require('../models/subscription.model');
      if (rows.length > 0) {
        const businessIds = rows.map(r => r.id);
        const modulesMap = await SubscriptionModel.getEnabledModulesBatch(businessIds);
        for (const row of rows) {
          row.modules = modulesMap[row.id] || [];
        }
      }
      
      res.json(rows);
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: 'Failed to fetch businesses' });
    }
  },

  async getBusinessDetails(req, res) {
    try {
      const businessId = parseInt(req.params.id, 10);
      const sub = await SubscriptionModel.getActiveSubscription(businessId);
      const modules = await SubscriptionModel.getEnabledModules(businessId);
      
      const { rows: payments } = await pool.query(`
        SELECT * FROM payments WHERE business_id = $1 ORDER BY created_at DESC
      `, [businessId]);

      const { rows: biz } = await pool.query(`SELECT * FROM businesses WHERE id = $1`, [businessId]);
      if (!biz[0]) return res.status(404).json({ error: 'Business not found' });

      res.json({ business: biz[0], subscription: sub, modules, payments });
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: 'Failed to fetch details' });
    }
  },

  async toggleModule(req, res) {
    try {
      const businessId = parseInt(req.params.id, 10);
      const { moduleKey, enabled } = req.body;
      if (!moduleKey || enabled === undefined) return res.status(400).json({ error: 'moduleKey and enabled are required' });
      
      await SubscriptionModel.setModuleOverride(businessId, moduleKey, enabled);
      res.json({ success: true, message: 'Module updated' });
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: 'Failed to toggle module' });
    }
  },
  
  async changePlan(req, res) {
    try {
      const businessId = parseInt(req.params.id, 10);
      const { planKey } = req.body;
      if (!planKey) return res.status(400).json({ error: 'planKey required' });
      
      await SubscriptionModel.changePlan(businessId, planKey);
      res.json({ success: true });
    } catch (err) {
      res.status(500).json({ error: 'Failed to change plan' });
    }
  },

  async recordPayment(req, res) {
    try {
      const businessId = parseInt(req.params.id, 10);
      const { amount, method, notes, extendDays } = req.body;
      const sub = await SubscriptionModel.getActiveSubscription(businessId);
      
      await SubscriptionModel.recordPayment({
        businessId,
        subscriptionId: sub ? sub.id : null,
        amount, method, notes, createdBy: req.user.userId
      });

      if (extendDays) {
        await pool.query(`
          UPDATE business_subscriptions 
          SET expires_at = COALESCE(expires_at, NOW()) + interval '1 day' * $2
          WHERE business_id = $1
        `, [businessId, extendDays]);
      }
      res.json({ success: true });
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: 'Failed to record payment' });
    }
  },

  async getStats(req, res) {
    try {
      const { rows: count } = await pool.query('SELECT COUNT(*) FROM businesses');
      const { rows: users } = await pool.query('SELECT COUNT(*) FROM users WHERE role != $1', ['super_admin']);
      const { rows: revenue } = await pool.query('SELECT COALESCE(SUM(amount), 0) as total FROM payments WHERE status = $1', ['success']);
      res.json({ stores: parseInt(count[0].count), users: parseInt(users[0].count), revenue: revenue[0].total });
    } catch(err) {
      console.error(err);
      res.status(500).json({ error: 'Failed to fetch stats' });
    }
  },

  async resetPassword(req, res) {
    try {
      const businessId = parseInt(req.params.id, 10);
      const bcrypt = require('bcrypt');
      const hash = await bcrypt.hash('123456', 10);
      
      const { rows } = await pool.query(
        `UPDATE users SET password_hash = $1 WHERE business_id = $2 AND role = 'owner' RETURNING phone`,
        [hash, businessId]
      );
      
      if (!rows.length) return res.status(404).json({ error: 'Owner not found' });
      res.json({ success: true, message: `Password reset to 123456 for phone ${rows[0].phone}` });
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: 'Failed to reset password' });
    }
  },

  async updateBusinessAdmin(req, res) {
    try {
      const businessId = parseInt(req.params.id, 10);
      const { planKey, modules, payment } = req.body;
      const SubscriptionModel = require('../models/subscription.model');
      
      if (planKey) {
        await SubscriptionModel.changePlan(businessId, planKey);
      }
      
      if (Array.isArray(modules)) {
        await pool.query('DELETE FROM business_module_overrides WHERE business_id = $1', [businessId]);
        for (const mod of modules) {
          await SubscriptionModel.setModuleOverride(businessId, mod, true);
        }
      }
      
      if (payment && payment.amount > 0) {
        const sub = await SubscriptionModel.getActiveSubscription(businessId);
        const extendDays = payment.extendDays || 30;
        
        await SubscriptionModel.recordPayment({
          businessId, 
          subscriptionId: sub ? sub.id : null, 
          amount: payment.amount, 
          method: payment.method || 'cash', 
          notes: payment.notes || 'Admin override', 
          createdBy: req.user ? req.user.userId : null
        });
        
        await pool.query(`
          UPDATE business_subscriptions 
          SET expires_at = COALESCE(expires_at, NOW()) + interval '1 day' * $2
          WHERE business_id = $1
        `, [businessId, extendDays]);
      }
      
      res.json({ success: true, message: 'Store updated successfully' });
    } catch(err) {
      console.error(err);
      res.status(500).json({ error: 'Failed to update store' });
    }
  }
};

module.exports = AdminController;
