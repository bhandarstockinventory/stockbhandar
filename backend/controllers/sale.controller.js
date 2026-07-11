const SaleModel = require('../models/sale.model');
const SessionModel = require('../models/session.model');

const SaleController = {
  /**
   * POST /api/sales
   * Body: { items: [{ productId, quantity }], discountAmount?, paymentType? }
   */
  async create(req, res) {
    try {
      const { items, discountAmount, paymentType, customerId } = req.body;

      if (!items || !Array.isArray(items) || items.length === 0) {
        return res.status(400).json({ error: 'items array is required and must not be empty.' });
      }
      
      if (paymentType === 'Customer Account' && !customerId) {
        return res.status(400).json({ error: 'Customer selection is required when checking out on credit.' });
      }

      const session = await SessionModel.getActiveSession(req.user.businessId, req.user.userId);
      if (!session) {
        return res.status(400).json({ error: 'Cannot process sale: No active POS session found.' });
      }

      const sale = await SaleModel.createSale({
        businessId: req.user.businessId,
        userId: req.user.userId,
        sessionId: session.id,
        customerId,
        items,
        discountAmount: discountAmount || 0,
        paymentType: paymentType || 'cash',
      });

      res.status(201).json(sale);
    } catch (err) {
      console.error('Create sale error:', err);
      // Surface stock/product errors as 400
      if (err.message.includes('not found') || err.message.includes('Insufficient')) {
        return res.status(400).json({ error: err.message });
      }
      res.status(500).json({ error: 'Failed to create sale.' });
    }
  },

  /**
   * GET /api/sales?startDate=&endDate=&limit=&offset=
   */
  async getAll(req, res) {
    try {
      const { startDate, endDate, limit, offset } = req.query;
      const sales = await SaleModel.findAll(req.user.businessId, {
        startDate, endDate, limit: parseInt(limit) || 50, offset: parseInt(offset) || 0,
      });
      res.json(sales);
    } catch (err) {
      console.error('Get sales error:', err);
      res.status(500).json({ error: 'Failed to fetch sales.' });
    }
  },

  /**
   * GET /api/sales/:id
   */
  async getById(req, res) {
    try {
      const sale = await SaleModel.findById(req.params.id, req.user.businessId);
      if (!sale) return res.status(404).json({ error: 'Sale not found.' });
      res.json(sale);
    } catch (err) {
      console.error('Get sale error:', err);
      res.status(500).json({ error: 'Failed to fetch sale.' });
    }
  },
};

module.exports = SaleController;
