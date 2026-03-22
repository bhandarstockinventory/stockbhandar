const InventoryModel = require('../models/inventory.model');

const InventoryController = {
  /**
   * POST /api/inventory/log
   * Body: { productId, change, reason }
   *   change: positive = stock in, negative = stock out
   */
  async adjustStock(req, res) {
    try {
      const { productId, change, reason } = req.body;

      if (!productId || change === undefined) {
        return res.status(400).json({ error: 'productId and change are required.' });
      }

      const result = await InventoryModel.adjustStock({
        productId,
        businessId: req.user.businessId,
        change: parseInt(change),
        reason,
      });

      res.status(201).json(result);
    } catch (err) {
      console.error('Adjust stock error:', err);
      if (err.message.includes('not found') || err.message.includes('Cannot reduce')) {
        return res.status(400).json({ error: err.message });
      }
      res.status(500).json({ error: 'Failed to adjust stock.' });
    }
  },

  /**
   * GET /api/inventory/logs?productId=&limit=&offset=
   */
  async getLogs(req, res) {
    try {
      const { productId, limit, offset } = req.query;
      let logs;

      if (productId) {
        logs = await InventoryModel.getLogs(productId, req.user.businessId, {
          limit: parseInt(limit) || 50,
          offset: parseInt(offset) || 0,
        });
      } else {
        logs = await InventoryModel.getAllLogs(req.user.businessId, {
          limit: parseInt(limit) || 50,
          offset: parseInt(offset) || 0,
        });
      }

      res.json(logs);
    } catch (err) {
      console.error('Get inventory logs error:', err);
      res.status(500).json({ error: 'Failed to fetch inventory logs.' });
    }
  },
};

module.exports = InventoryController;
