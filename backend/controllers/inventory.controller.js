const InventoryModel = require('../models/inventory.model');

const InventoryController = {
  // GET /api/inventory/locations
  async getLocations(req, res) {
    try {
      const locations = await InventoryModel.getLocations(req.user.businessId);
      res.json(locations);
    } catch (err) {
      console.error('Get locations error:', err);
      res.status(500).json({ error: 'Failed to fetch locations.' });
    }
  },

  // POST /api/inventory/move
  async createMove(req, res) {
    try {
      const { productId, qty, sourceLocationId, destLocationId, reference } = req.body;

      if (!productId || !qty || !sourceLocationId || !destLocationId) {
        return res.status(400).json({ error: 'Missing required move fields.' });
      }

      if (sourceLocationId === destLocationId) {
        return res.status(400).json({ error: 'Source and Destination cannot be the same.' });
      }

      const move = await InventoryModel.createMove({
        businessId: req.user.businessId,
        userId: req.user.userId,
        productId,
        qty: parseInt(qty, 10),
        sourceLocationId,
        destLocationId,
        reference
      });

      res.status(201).json(move);
    } catch (err) {
      console.error('Create move error:', err);
      return res.status(400).json({ error: err.message });
    }
  },

  // GET /api/inventory/moves
  async getMoves(req, res) {
    try {
      const { productId, limit, offset } = req.query;
      const moves = await InventoryModel.getMoves(req.user.businessId, productId, {
        limit: parseInt(limit) || 50,
        offset: parseInt(offset) || 0
      });
      res.json(moves);
    } catch (err) {
      console.error('Get moves error:', err);
      res.status(500).json({ error: 'Failed to fetch inventory moves.' });
    }
  },

  // Legacy POST /api/inventory/log 
  async adjustStock(req, res) {
    try {
      const { productId, change, reason } = req.body;
      if (!productId || change === undefined) {
        return res.status(400).json({ error: 'productId and change are required.' });
      }

      const result = await InventoryModel.adjustStock(req.user.businessId, req.user.userId, req.body);
      res.status(201).json(result);
    } catch (err) {
      console.error('Adjust stock error:', err);
      return res.status(400).json({ error: err.message });
    }
  },
};

module.exports = InventoryController;
