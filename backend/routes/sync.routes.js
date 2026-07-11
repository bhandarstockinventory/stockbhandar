const express = require('express');
const router = express.Router();
const syncController = require('../controllers/sync.controller');
const authenticate = require('../middleware/auth');

router.get('/', authenticate, syncController.pullSync);
router.post('/batch', authenticate, syncController.batchSync);

module.exports = router;
