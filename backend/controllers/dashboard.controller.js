const { dashboardRepo } = require('../repositories');

const DashboardController = {
  /**
   * GET /api/dashboard
   * Returns: todaySales, todayOrders, todayProfit, lowStockCount, topProducts
   */
  async get(req, res) {
    try {
      const data = await dashboardRepo.getDashboard(req.user.businessId);
      res.json(data);
    } catch (err) {
      console.error('Dashboard error:', err);
      res.status(500).json({ error: 'Failed to load dashboard.' });
    }
  },
};

module.exports = DashboardController;
