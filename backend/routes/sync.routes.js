const express = require('express');
const router = express.Router();
const SyncController = require('../controllers/sync.controller');
const authMiddleware = require('../middleware/auth');

router.use(authMiddleware);

router.get('/pull', SyncController.pull);
router.post('/batch', SyncController.batchPush);
router.get('/status', SyncController.getStatus);

// Backward compatibility for legacy mobile app calling GET /api/sync
router.get('/', SyncController.pull);

module.exports = router;
