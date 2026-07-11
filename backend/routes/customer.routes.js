const express = require('express');
const router = express.Router();
const CustomerController = require('../controllers/customer.controller');
const authMiddleware = require('../middleware/auth');
const validate = require('../middleware/validate');
const { CreateCustomerSchema, RecordPaymentSchema } = require('@app/validation');

router.use(authMiddleware);

router.get('/', CustomerController.getAll);
// POST /api/customers — validated via @app/validation (ADR-004)
router.post('/', validate(CreateCustomerSchema), CustomerController.create);
// POST /api/customers/:id/payment — validated via @app/validation (ADR-004)
router.post('/:id/payment', validate(RecordPaymentSchema), CustomerController.recordPayment);
router.get('/:id/orders', CustomerController.getOrders);

module.exports = router;
