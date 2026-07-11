const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const POSSettingsController = require('../controllers/posSettings.controller');

router.get('/', auth, POSSettingsController.get);
router.put('/', auth, POSSettingsController.update);

module.exports = router;
