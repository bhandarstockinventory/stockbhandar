const express = require('express');
const router = express.Router();
const c = require('../controllers/expense.controller');
const authenticate = require('../middleware/auth');

router.use(authenticate);

router.get('/categories', c.getCategories);
router.post('/categories', c.createCategory);
router.post('/', c.createExpense);
router.get('/', c.getExpenses);
router.get('/summary', c.getExpenseSummary);
router.delete('/:id', c.deleteExpense);

module.exports = router;
