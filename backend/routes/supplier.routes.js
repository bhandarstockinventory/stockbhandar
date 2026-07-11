const express = require('express');
const router = express.Router();
const c = require('../controllers/supplier.controller');
const authenticate = require('../middleware/auth');

// Suppliers
router.post('/suppliers', authenticate, c.createSupplier);
router.get('/suppliers', authenticate, c.getSuppliers);
router.get('/suppliers/:id', authenticate, c.getSupplierById);
router.put('/suppliers/:id', authenticate, c.updateSupplier);

// Purchase Orders
router.post('/purchase-orders', authenticate, c.createPO);
router.get('/purchase-orders', authenticate, c.getPOs);
router.get('/purchase-orders/:id', authenticate, c.getPOById);
router.post('/purchase-orders/:id/receive', authenticate, c.receivePO);

module.exports = router;
