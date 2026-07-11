const express = require('express');
const router = express.Router();
const SessionController = require('../controllers/session.controller');
const authMiddleware = require('../middleware/auth');
const validate = require('../middleware/validate');
const { OpenSessionSchema, CloseSessionSchema, CashIOSchema } = require('@app/validation');

router.use(authMiddleware);

// POST /api/sessions/open — validated via @app/validation (ADR-004)
router.post('/open', validate(OpenSessionSchema), SessionController.openSession);
router.get('/active', SessionController.getActiveSession);
router.get('/summary', SessionController.getSessionSummary);
// POST /api/sessions/cash-io — validated via @app/validation (ADR-004)
router.post('/cash-io', validate(CashIOSchema), SessionController.cashInOut);
router.get('/cash-io-history', SessionController.getCashIOHistory);
// POST /api/sessions/close — validated via @app/validation (ADR-004)
router.post('/close', validate(CloseSessionSchema), SessionController.closeSession);

module.exports = router;
