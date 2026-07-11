const express = require('express');
const router = express.Router();
const c = require('../controllers/return.controller');
const authenticate = require('../middleware/auth');

router.use(authenticate);

router.post('/', c.createReturn);
router.get('/', c.getReturns);
router.get('/:id', c.getReturnDetail);

module.exports = router;
