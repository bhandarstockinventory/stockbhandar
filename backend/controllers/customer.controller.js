const CustomerModel = require('../models/customer.model');

const CustomerController = {
  async getAll(req, res) {
    try {
      const customers = await CustomerModel.getAll(req.user.businessId);
      res.json(customers);
    } catch (err) {
      console.error('Fetch customer error:', err);
      res.status(500).json({ error: 'Failed to fetch customers.' });
    }
  },

  async create(req, res) {
    try {
      const { name, phone, email } = req.body;
      if (!name) return res.status(400).json({ error: 'Customer Name is required.' });
      
      const customer = await CustomerModel.create({
        businessId: req.user.businessId,
        name, phone, email
      });
      res.status(201).json(customer);
    } catch (err) {
      console.error('Create customer error:', err);
      res.status(500).json({ error: 'Failed to create customer.' });
    }
  },

  async recordPayment(req, res) {
    try {
      const { amount } = req.body;
      const customerId = req.params.id;
      if (!amount || isNaN(amount) || amount <= 0) {
        return res.status(400).json({ error: 'Invalid payment amount.' });
      }

      const customer = await CustomerModel.recordPayment({
        businessId: req.user.businessId,
        customerId,
        amount
      });
      res.json(customer);
    } catch (err) {
      console.error('Record payment error:', err);
      res.status(500).json({ error: 'Failed to record customer payment.' });
    }
  },

  async getOrders(req, res) {
    try {
      const orders = await CustomerModel.getOrders(req.user.businessId, req.params.id);
      res.json(orders);
    } catch (err) {
      console.error('Fetch customer orders error:', err);
      res.status(500).json({ error: 'Failed to fetch customer orders.' });
    }
  }
};

module.exports = CustomerController;
