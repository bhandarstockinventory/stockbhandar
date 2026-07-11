const express = require('express');
const router = express.Router();
const ReportController = require('../controllers/report.controller');
const authMiddleware = require('../middleware/auth');

router.use(authMiddleware);

router.get('/daily-sale', ReportController.dailySale);

module.exports = router;
