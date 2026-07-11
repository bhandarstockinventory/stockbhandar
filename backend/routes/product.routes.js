const express = require('express');
const router = express.Router();
const authenticate = require('../middleware/auth');
const validate = require('../middleware/validate');
const { CreateProductSchema, UpdateProductSchema } = require('@app/validation');
const ProductController = require('../controllers/product.controller');

// All product routes require authentication
router.use(authenticate);

// GET /api/products/search?q=term  (must be before /:id)
router.get('/search', ProductController.search);

// GET /api/products/categories
router.get('/categories', ProductController.getCategories);

// GET /api/products/stats — product counts by status (for tab badges)
router.get('/stats', ProductController.getStats);

// GET /api/products/barcode/:barcode
router.get('/barcode/:barcode', ProductController.getByBarcode);

// PUT /api/products/bulk-status — bulk update status (must be before /:id)
router.put('/bulk-status', ProductController.bulkUpdateStatus);

// POST /api/products/bulk-delete — bulk soft-delete (must be before /:id)
router.post('/bulk-delete', ProductController.bulkDelete);

// GET /api/products — paginated, filterable, sortable
router.get('/', ProductController.getAll);

// GET /api/products/:id
router.get('/:id', ProductController.getById);

// POST /api/products — validated via @app/validation (ADR-004)
router.post('/', validate(CreateProductSchema), ProductController.create);

// PUT /api/products/:id — validated via @app/validation (ADR-004)
router.put('/:id', validate(UpdateProductSchema), ProductController.update);

// DELETE /api/products/:id
router.delete('/:id', ProductController.remove);

// POST /api/products/:id/image — upload product image (base64)
router.post('/:id/image', ProductController.uploadImage);

module.exports = router;
