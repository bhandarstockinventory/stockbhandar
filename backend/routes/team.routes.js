const express = require('express');
const router = express.Router();
const c = require('../controllers/team.controller');
const authenticate = require('../middleware/auth');
const authorize = require('../middleware/authorize');

router.use(authenticate);

// User management (admin only)
router.post('/users/invite', authorize('admin'), c.inviteUser);
router.get('/users', authorize('admin', 'manager'), c.getUsers);
router.put('/users/:id/role', authorize('admin'), c.changeRole);
router.put('/users/:id/toggle', authorize('admin'), c.toggleUser);

// Audit logs (admin only)
router.get('/audit-logs', authorize('admin'), c.getAuditLogs);

module.exports = router;
