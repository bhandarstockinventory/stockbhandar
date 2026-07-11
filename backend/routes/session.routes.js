const express = require('express');
const router = express.Router();
const SessionController = require('../controllers/session.controller');
const authMiddleware = require('../middleware/auth');

router.use(authMiddleware);

router.post('/open', SessionController.openSession);
router.get('/active', SessionController.getActiveSession);
router.get('/summary', SessionController.getSessionSummary);
router.post('/cash-io', SessionController.cashInOut);
router.get('/cash-io-history', SessionController.getCashIOHistory);
router.post('/close', SessionController.closeSession);

module.exports = router;
