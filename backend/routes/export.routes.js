const express = require('express');
const router = express.Router();
const c = require('../controllers/export.controller');
const authenticate = require('../middleware/auth');
const authorize = require('../middleware/authorize');

router.use(authenticate);

// CSV Exports (admin/manager)
router.get('/sales', authorize('admin', 'manager'), c.exportSales);
router.get('/inventory', authorize('admin', 'manager'), c.exportInventory);
router.get('/expenses', authorize('admin', 'manager'), c.exportExpenses);
router.get('/gst', authorize('admin', 'manager'), c.exportGST);
router.get('/purchase-orders', authorize('admin', 'manager'), c.exportPurchaseOrders);

// Barcode labels (any authenticated user)
router.post('/barcode-labels', c.barcodeLabels);

module.exports = router;
