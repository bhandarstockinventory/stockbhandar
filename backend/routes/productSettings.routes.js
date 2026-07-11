const express = require('express');
const router = express.Router();
const authenticate = require('../middleware/auth');
const ProductSettingsController = require('../controllers/productSettings.controller');

router.use(authenticate);

// Product settings
router.get('/', ProductSettingsController.get);
router.put('/', ProductSettingsController.update);

// Custom units
router.get('/custom-units', ProductSettingsController.getCustomUnits);
router.post('/custom-units', ProductSettingsController.createCustomUnit);
router.put('/custom-units/:id', ProductSettingsController.updateCustomUnit);
router.delete('/custom-units/:id', ProductSettingsController.deleteCustomUnit);

// Category management
router.put('/categories/:name', ProductSettingsController.renameCategory);
router.delete('/categories/:name', ProductSettingsController.deleteCategory);

module.exports = router;
