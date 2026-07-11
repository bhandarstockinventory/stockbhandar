const { saleRepo, checkoutService } = require('../repositories');

const SaleController = {
  /**
   * POST /api/sales
   * Body: { items: [{ productId, quantity }], discountAmount?, paymentType? }
   *
   * Delegates to CheckoutService which:
   *   1. Validates session
   *   2. Validates stock via Product entity
   *   3. Builds Sale/SaleItem entities (calculates totals)
   *   4. Persists via PgSaleRepository
   */
  async create(req, res) {
    try {
      const sale = await checkoutService.checkout(
        req.user.businessId,
        req.user.userId,
        req.body,
      );
      res.status(201).json(sale);
    } catch (err) {
      console.error('Create sale error:', err);
      // Surface validation/stock/product errors as 400
      if (
        err.message.includes('not found') ||
        err.message.includes('Insufficient') ||
        err.message.includes('required') ||
        err.message.includes('Customer') ||
        err.message.includes('No active POS session') ||
        err.message.includes('cannot be negative') ||
        err.message.includes('cannot exceed')
      ) {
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
      const sales = await saleRepo.findAll(req.user.businessId, {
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
      const sale = await saleRepo.findById(req.params.id, req.user.businessId);
      if (!sale) return res.status(404).json({ error: 'Sale not found.' });
      res.json(sale);
    } catch (err) {
      console.error('Get sale error:', err);
      res.status(500).json({ error: 'Failed to fetch sale.' });
    }
  },
};

module.exports = SaleController;
