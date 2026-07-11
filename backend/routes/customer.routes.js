const express = require('express');
const router = express.Router();
const CustomerController = require('../controllers/customer.controller');
const authMiddleware = require('../middleware/auth');

router.use(authMiddleware);

router.get('/', CustomerController.getAll);
router.post('/', CustomerController.create);
router.post('/:id/payment', CustomerController.recordPayment);
router.get('/:id/orders', CustomerController.getOrders);

module.exports = router;
