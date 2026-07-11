const express = require('express');
const router = express.Router();
const InventoryController = require('../controllers/inventory.controller');
const authMiddleware = require('../middleware/auth');

router.use(authMiddleware);

// Advanced Stock Move endpoints
router.get('/locations', InventoryController.getLocations);
router.post('/move', InventoryController.createMove);
router.get('/moves', InventoryController.getMoves);

// Legacy fallback
router.post('/log', InventoryController.adjustStock);

module.exports = router;
