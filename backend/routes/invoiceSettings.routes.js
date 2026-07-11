const express = require('express');
const router = express.Router();
const c = require('../controllers/invoiceSettings.controller');
const authenticate = require('../middleware/auth');

router.use(authenticate);

router.get('/', c.getInvoiceSettings);
router.put('/', c.updateInvoiceSettings);

module.exports = router;
