const express = require('express');
const router = express.Router();
const authenticate = require('../middleware/auth');
const DashboardController = require('../controllers/dashboard.controller');

router.use(authenticate);

// GET /api/dashboard
router.get('/', DashboardController.get);

module.exports = router;
