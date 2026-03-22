const express = require('express');
const router = express.Router();
const authenticate = require('../middleware/auth');
const ProductController = require('../controllers/product.controller');

// All product routes require authentication
router.use(authenticate);

// GET /api/products/search?q=term  (must be before /:id)
router.get('/search', ProductController.search);

// GET /api/products/barcode/:barcode
router.get('/barcode/:barcode', ProductController.getByBarcode);

// GET /api/products
router.get('/', ProductController.getAll);

// GET /api/products/:id
router.get('/:id', ProductController.getById);

// POST /api/products
router.post('/', ProductController.create);

// PUT /api/products/:id
router.put('/:id', ProductController.update);

// DELETE /api/products/:id
router.delete('/:id', ProductController.remove);

module.exports = router;
