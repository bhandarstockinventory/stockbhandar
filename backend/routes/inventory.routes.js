const express = require('express');
const router = express.Router();
const authenticate = require('../middleware/auth');
const InventoryController = require('../controllers/inventory.controller');

router.use(authenticate);

// POST /api/inventory/log
router.post('/log', InventoryController.adjustStock);

// GET /api/inventory/logs?productId=&limit=&offset=
router.get('/logs', InventoryController.getLogs);

module.exports = router;
