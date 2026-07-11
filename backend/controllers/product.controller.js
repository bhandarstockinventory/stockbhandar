const ProductModel = require('../models/product.model');
const path = require('path');
const fs = require('fs');

const ProductController = {
  /**
   * GET /api/products
   * Supports: ?page=1&limit=50&sort=name&order=asc&status=active&category=Food&search=potato&lowStock=true
   */
  async getAll(req, res) {
    try {
      const {
        page = 1,
        limit = 50,
        sort: sortBy = 'name',
        order: sortOrder = 'ASC',
        status,
        category,
        search,
        lowStock,
      } = req.query;

      const result = await ProductModel.findAll(req.user.businessId, {
        page: parseInt(page, 10) || 1,
        limit: Math.min(parseInt(limit, 10) || 50, 200), // Cap at 200
        sortBy,
        sortOrder,
        status,
        category,
        search,
        lowStock: lowStock === 'true',
      });

      res.json(result);
    } catch (err) {
      console.error('Get products error:', err);
      res.status(500).json({ error: 'Failed to fetch products.' });
    }
  },

  /**
   * GET /api/products/stats
   * Returns product counts by status for tab badges.
   */
  async getStats(req, res) {
    try {
      const stats = await ProductModel.getStats(req.user.businessId);
      res.json(stats);
    } catch (err) {
      console.error('Get product stats error:', err);
      res.status(500).json({ error: 'Failed to fetch product stats.' });
    }
  },

  // GET /api/products/categories
  async getCategories(req, res) {
    try {
      const categories = await ProductModel.getCategories(req.user.businessId);
      res.json(categories);
    } catch (err) {
      console.error('Get categories error:', err);
      res.status(500).json({ error: 'Failed to fetch categories.' });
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
      const { name, sku, barcode, price, costPrice, gstPercent, stock, lowStockThreshold, category, productType, weight, volume, description, internalNotes, reference, tags, trackInventory, status, hsnCode, unit, allowFractions, imageUrl, sortOrder } = req.body;
      if (!name || price === undefined) {
        return res.status(400).json({ error: 'name and price are required.' });
      }
      const product = await ProductModel.create({
        businessId: req.user.businessId, name, sku, barcode, price, costPrice, gstPercent, stock, lowStockThreshold, category, productType, weight, volume, description, internalNotes, reference, tags, trackInventory, status, hsnCode, unit, allowFractions, imageUrl, sortOrder,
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

  /**
   * PUT /api/products/bulk-status
   * Body: { ids: [1,2,3], status: 'archived' }
   */
  async bulkUpdateStatus(req, res) {
    try {
      const { ids, status } = req.body;
      if (!ids || !Array.isArray(ids) || ids.length === 0) {
        return res.status(400).json({ error: 'ids array is required.' });
      }
      if (!['active', 'draft', 'archived'].includes(status)) {
        return res.status(400).json({ error: 'status must be active, draft, or archived.' });
      }
      const count = await ProductModel.bulkUpdateStatus(ids, req.user.businessId, status);
      res.json({ message: `${count} product(s) updated to ${status}.`, count });
    } catch (err) {
      console.error('Bulk update status error:', err);
      res.status(500).json({ error: 'Failed to update product status.' });
    }
  },

  /**
   * POST /api/products/bulk-delete
   * Body: { ids: [1,2,3] }
   */
  async bulkDelete(req, res) {
    try {
      const { ids } = req.body;
      if (!ids || !Array.isArray(ids) || ids.length === 0) {
        return res.status(400).json({ error: 'ids array is required.' });
      }
      const count = await ProductModel.bulkDelete(ids, req.user.businessId);
      res.json({ message: `${count} product(s) deleted.`, count });
    } catch (err) {
      console.error('Bulk delete error:', err);
      res.status(500).json({ error: 'Failed to delete products.' });
    }
  },

  /**
   * POST /api/products/:id/image
   * Body: { image: "base64-encoded-string" }
   * Saves to disk and returns the URL.
   */
  async uploadImage(req, res) {
    try {
      const { image } = req.body;
      if (!image) return res.status(400).json({ error: 'image (base64) is required.' });

      const productId = req.params.id;
      const businessId = req.user.businessId;

      // Verify product belongs to business
      const product = await ProductModel.findById(productId, businessId);
      if (!product) return res.status(404).json({ error: 'Product not found.' });

      // Create uploads directory if it doesn't exist
      const uploadsDir = path.join(__dirname, '..', 'uploads', 'products');
      if (!fs.existsSync(uploadsDir)) {
        fs.mkdirSync(uploadsDir, { recursive: true });
      }

      // Decode base64 and save
      const matches = image.match(/^data:image\/([\w+]+);base64,(.+)$/);
      let buffer, ext;
      if (matches) {
        ext = matches[1] === 'jpeg' ? 'jpg' : matches[1];
        buffer = Buffer.from(matches[2], 'base64');
      } else {
        // Assume raw base64 without data URI prefix
        ext = 'jpg';
        buffer = Buffer.from(image, 'base64');
      }

      const filename = `${businessId}_${productId}_${Date.now()}.${ext}`;
      const filepath = path.join(uploadsDir, filename);
      fs.writeFileSync(filepath, buffer);

      const imageUrl = `/uploads/products/${filename}`;

      // Update product record
      await ProductModel.update(productId, businessId, { image_url: imageUrl });

      res.json({ imageUrl, message: 'Image uploaded successfully.' });
    } catch (err) {
      console.error('Upload image error:', err);
      res.status(500).json({ error: 'Failed to upload image.' });
    }
  },
};

module.exports = ProductController;
