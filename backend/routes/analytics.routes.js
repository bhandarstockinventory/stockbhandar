const express = require('express');
const router = express.Router();
const a = require('../controllers/analytics.controller');
const authenticate = require('../middleware/auth');

router.use(authenticate);

router.get('/sales-trend', a.salesTrend);
router.get('/category-breakdown', a.categoryBreakdown);
router.get('/profit-analysis', a.profitAnalysis);
router.get('/gst-summary', a.gstSummary);
router.get('/supplier-performance', a.supplierPerformance);

module.exports = router;
