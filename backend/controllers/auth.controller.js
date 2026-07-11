const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const pool = require('../config/db');
const UserModel = require('../models/user.model');
const SubscriptionModel = require('../models/subscription.model');

const SALT_ROUNDS = 10;

const AuthController = {
  /**
   * POST /api/auth/register
   * Body: { businessName, name, phone, password }
   */
  async register(req, res) {
    try {
      const { businessName, name, phone, password, gstNumber } = req.body;

      if (!businessName || !name || !phone || !password) {
        return res.status(400).json({ error: 'businessName, name, phone, and password are required.' });
      }

      // Check if phone already exists
      const existing = await UserModel.findByPhone(phone);
      if (existing) {
        return res.status(409).json({ error: 'Phone number already registered.' });
      }

      // Create business first
      const { rows: bizRows } = await pool.query(
        `INSERT INTO businesses (name, gst_number) VALUES ($1, $2) RETURNING id`,
        [businessName, gstNumber || null]
      );
      const businessId = bizRows[0].id;

      // Create user
      const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);
      const user = await UserModel.create({ businessId, name, phone, passwordHash, role: 'owner' });

      // Create default Pro subscription
      await SubscriptionModel.createDefaultSubscription(businessId);
      const modules = await SubscriptionModel.getEnabledModules(businessId);
      const subscription = await SubscriptionModel.getActiveSubscription(businessId);

      // Issue JWT
      const token = jwt.sign(
        { userId: user.id, businessId, role: user.role },
        process.env.JWT_SECRET || 'stockbhandar_secret_mvp',
        { expiresIn: '30d' }
      );

      res.status(201).json({
        message: 'Registration successful',
        token,
        user: { id: user.id, name: user.name, phone: user.phone, role: user.role, businessId, modules, subscription },
      });
    } catch (err) {
      console.error('Register error:', err);
      res.status(500).json({ error: 'Registration failed.' });
    }
  },

  /**
   * POST /api/auth/login
   * Body: { phone, password }
   */
  async login(req, res) {
    try {
      const { phone, password } = req.body;

      if (!phone || !password) {
        return res.status(400).json({ error: 'Phone and password are required.' });
      }

      const user = await UserModel.findByPhone(phone);
      if (!user) {
        return res.status(401).json({ error: 'Invalid phone or password.' });
      }

      const valid = await bcrypt.compare(password, user.password_hash);
      if (!valid) {
        return res.status(401).json({ error: 'Invalid phone or password.' });
      }

      const token = jwt.sign(
        { userId: user.id, businessId: user.business_id, role: user.role },
        process.env.JWT_SECRET || 'stockbhandar_secret_mvp',
        { expiresIn: '30d' }
      );

      const modules = await SubscriptionModel.getEnabledModules(user.business_id);
      const subscription = await SubscriptionModel.getActiveSubscription(user.business_id);

      res.json({
        message: 'Login successful',
        token,
        user: {
          id: user.id,
          name: user.name,
          phone: user.phone,
          role: user.role,
          businessId: user.business_id,
          businessName: user.business_name,
          modules,
          subscription,
        },
      });
    } catch (err) {
      console.error('Login error:', err);
      res.status(500).json({ error: 'Login failed.' });
    }
  },
};

module.exports = AuthController;
