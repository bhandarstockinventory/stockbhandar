const express = require('express');
const router = express.Router();
const authenticate = require('../middleware/auth');
const SaleController = require('../controllers/sale.controller');

router.use(authenticate);

// POST /api/sales
router.post('/', SaleController.create);

// GET /api/sales
router.get('/', SaleController.getAll);

// GET /api/sales/:id
router.get('/:id', SaleController.getById);

module.exports = router;
