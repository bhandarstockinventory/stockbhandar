const pool = require('../config/db');

const SubscriptionModel = {
  async getActiveSubscription(businessId) {
    const { rows } = await pool.query(`
      SELECT s.*, p.key as plan_key, p.name as plan_name, p.price_monthly, p.max_products, p.max_users
      FROM business_subscriptions s
      JOIN plans p ON s.plan_id = p.id
      WHERE s.business_id = $1
    `, [businessId]);
    return rows[0] || null;
  },

  async getEnabledModules(businessId) {
    const { rows: planModules } = await pool.query(`
      SELECT pm.module_key 
      FROM business_subscriptions s
      JOIN plan_modules pm ON s.plan_id = pm.plan_id
      WHERE s.business_id = $1
    `, [businessId]);

    const { rows: overrides } = await pool.query(`
      SELECT module_key, enabled
      FROM business_module_overrides
      WHERE business_id = $1
    `, [businessId]);

    const overrideMap = {};
    overrides.forEach(o => overrideMap[o.module_key] = o.enabled);

    const baseModules = planModules.map(r => r.module_key);
    
    const finalModules = new Set(baseModules);
    for (const [key, enabled] of Object.entries(overrideMap)) {
      if (enabled) finalModules.add(key);
      else finalModules.delete(key);
    }

    return Array.from(finalModules);
  },

  async getEnabledModulesBatch(businessIds) {
    if (!businessIds || businessIds.length === 0) return {};
    
    // Batch query 1: Plan granted modules
    const { rows: planModules } = await pool.query(`
      SELECT s.business_id, pm.module_key 
      FROM business_subscriptions s
      JOIN plan_modules pm ON s.plan_id = pm.plan_id
      WHERE s.business_id = ANY($1::int[])
    `, [businessIds]);

    // Batch query 2: Business level overrides (additions / removals)
    const { rows: overrides } = await pool.query(`
      SELECT business_id, module_key, enabled
      FROM business_module_overrides
      WHERE business_id = ANY($1::int[])
    `, [businessIds]);

    const resultMap = {};
    for (const id of businessIds) {
      resultMap[id] = new Set();
    }

    for (const r of planModules) {
      if (resultMap[r.business_id]) {
        resultMap[r.business_id].add(r.module_key);
      }
    }

    for (const o of overrides) {
      if (resultMap[o.business_id]) {
        if (o.enabled) resultMap[o.business_id].add(o.module_key);
        else resultMap[o.business_id].delete(o.module_key);
      }
    }

    const finalResult = {};
    for (const id of businessIds) {
      finalResult[id] = Array.from(resultMap[id]);
    }
    return finalResult;
  },

  async createDefaultSubscription(businessId) {
    const { rows } = await pool.query(`
      INSERT INTO business_subscriptions (business_id, plan_id, status, payment_method)
      VALUES ($1, (SELECT id FROM plans WHERE key = 'pro'), 'active', 'free')
      RETURNING *
    `, [businessId]);
    return rows[0];
  },

  async recordPayment({ businessId, subscriptionId, amount, method, notes, createdBy }) {
    const { rows } = await pool.query(`
      INSERT INTO payments (business_id, subscription_id, amount, method, notes, created_by)
      VALUES ($1, $2, $3, $4, $5, $6)
      RETURNING *
    `, [businessId, subscriptionId, amount, method, notes, createdBy]);
    return rows[0];
  },

  async changePlan(businessId, planKey) {
    const { rows } = await pool.query(`
      INSERT INTO business_subscriptions (business_id, plan_id, status, payment_method)
      VALUES ($1, (SELECT id FROM plans WHERE key = $2), 'active', 'manual')
      ON CONFLICT (business_id) 
      DO UPDATE SET plan_id = (SELECT id FROM plans WHERE key = $2)
      RETURNING *
    `, [businessId, planKey]);
    return rows[0];
  },

  async setModuleOverride(businessId, moduleKey, enabled) {
    const { rows } = await pool.query(`
      INSERT INTO business_module_overrides (business_id, module_key, enabled)
      VALUES ($1, $2, $3)
      ON CONFLICT (business_id, module_key) 
      DO UPDATE SET enabled = EXCLUDED.enabled
      RETURNING *
    `, [businessId, moduleKey, enabled]);
    return rows[0];
  }
};

module.exports = SubscriptionModel;
