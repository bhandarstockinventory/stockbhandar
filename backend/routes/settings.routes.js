const express = require('express');
const router = express.Router();
const authenticate = require('../middleware/auth');
const SettingsController = require('../controllers/settings.controller');

router.use(authenticate);

router.get('/business', SettingsController.getBusinessProfile);
router.put('/business', SettingsController.updateBusinessProfile);
router.get('/subscription', SettingsController.getSubscriptionDetails);

module.exports = router;
