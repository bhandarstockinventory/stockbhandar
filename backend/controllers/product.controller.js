const ProductModel = require('../models/product.model');

const ProductController = {
  // GET /api/products
  async getAll(req, res) {
    try {
      const products = await ProductModel.findAll(req.user.businessId);
      res.json(products);
    } catch (err) {
      console.error('Get products error:', err);
      res.status(500).json({ error: 'Failed to fetch products.' });
    }
  },

  // GET /api/products/search?q=term
  async search(req, res) {
    try {
      const { q } = req.query;
      if (!q) return res.status(400).json({ error: 'Search query (q) is required.' });
      const products = await ProductModel.search(q, req.user.businessId);
      res.json(products);
    } catch (err) {
      console.error('Search products error:', err);
      res.status(500).json({ error: 'Search failed.' });
    }
  },

  // GET /api/products/barcode/:barcode
  async getByBarcode(req, res) {
    try {
      const product = await ProductModel.findByBarcode(req.params.barcode, req.user.businessId);
      if (!product) return res.status(404).json({ error: 'Product not found for this barcode.' });
      res.json(product);
    } catch (err) {
      console.error('Barcode lookup error:', err);
      res.status(500).json({ error: 'Barcode lookup failed.' });
    }
  },

  // GET /api/products/:id
  async getById(req, res) {
    try {
      const product = await ProductModel.findById(req.params.id, req.user.businessId);
      if (!product) return res.status(404).json({ error: 'Product not found.' });
      res.json(product);
    } catch (err) {
      console.error('Get product error:', err);
      res.status(500).json({ error: 'Failed to fetch product.' });
    }
  },

  // POST /api/products
  async create(req, res) {
    try {
      const { name, sku, barcode, price, costPrice, gstPercent, stock, lowStockThreshold } = req.body;
      if (!name || price === undefined) {
        return res.status(400).json({ error: 'name and price are required.' });
      }
      const product = await ProductModel.create({
        businessId: req.user.businessId, name, sku, barcode, price, costPrice, gstPercent, stock, lowStockThreshold,
      });
      res.status(201).json(product);
    } catch (err) {
      console.error('Create product error:', err);
      res.status(500).json({ error: 'Failed to create product.' });
    }
  },

  // PUT /api/products/:id
  async update(req, res) {
    try {
      const product = await ProductModel.update(req.params.id, req.user.businessId, req.body);
      if (!product) return res.status(404).json({ error: 'Product not found.' });
      res.json(product);
    } catch (err) {
      console.error('Update product error:', err);
      res.status(500).json({ error: 'Failed to update product.' });
    }
  },

  // DELETE /api/products/:id
  async remove(req, res) {
    try {
      const deleted = await ProductModel.delete(req.params.id, req.user.businessId);
      if (!deleted) return res.status(404).json({ error: 'Product not found.' });
      res.json({ message: 'Product deleted successfully.' });
    } catch (err) {
      console.error('Delete product error:', err);
      res.status(500).json({ error: 'Failed to delete product.' });
    }
  },
};

module.exports = ProductController;
