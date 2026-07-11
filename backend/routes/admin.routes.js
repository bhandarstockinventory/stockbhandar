const express = require('express');
const router = express.Router();
const authenticate = require('../middleware/auth');
const requireAdmin = require('../middleware/admin.middleware');
const AdminController = require('../controllers/admin.controller');

router.use(authenticate);
router.use(requireAdmin);

router.get('/businesses', AdminController.getBusinesses);
router.get('/businesses/:id', AdminController.getBusinessDetails);
router.put('/businesses/:id/plan', AdminController.changePlan);
router.put('/businesses/:id/modules', AdminController.toggleModule);
router.post('/businesses/:id/payment', AdminController.recordPayment);
router.post('/businesses/:id/reset_password', AdminController.resetPassword);
router.put('/businesses/:id', AdminController.updateBusinessAdmin);
router.get('/stats', AdminController.getStats);

module.exports = router;
