const express = require('express');
const router = express.Router();
const invoiceController = require('../controllers/invoice.controller');
const authenticate = require('../middleware/auth');

router.post('/', authenticate, invoiceController.createInvoice);
router.get('/', authenticate, invoiceController.getInvoices);
router.get('/:id', authenticate, invoiceController.getInvoiceById);
router.post('/from-sale/:saleId', authenticate, invoiceController.generateFromSale);

module.exports = router;
