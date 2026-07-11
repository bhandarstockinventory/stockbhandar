const express = require('express');
const router = express.Router();
const authenticate = require('../middleware/auth');
const validate = require('../middleware/validate');
const { CreateSaleSchema } = require('@app/validation');
const SaleController = require('../controllers/sale.controller');

router.use(authenticate);

// POST /api/sales — validated via @app/validation (ADR-004)
router.post('/', validate(CreateSaleSchema), SaleController.create);

// GET /api/sales
router.get('/', SaleController.getAll);

// GET /api/sales/:id
router.get('/:id', SaleController.getById);

module.exports = router;
