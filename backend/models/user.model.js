const pool = require('../config/db');

const UserModel = {
  async findByPhone(phone) {
    const { rows } = await pool.query(
      'SELECT u.*, b.name AS business_name FROM users u JOIN businesses b ON u.business_id = b.id WHERE u.phone = $1',
      [phone]
    );
    return rows[0] || null;
  },

  async create({ businessId, name, phone, passwordHash, role = 'owner' }) {
    const { rows } = await pool.query(
      `INSERT INTO users (business_id, name, phone, password_hash, role)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING id, business_id, name, phone, role, created_at`,
      [businessId, name, phone, passwordHash, role]
    );
    return rows[0];
  },
};

module.exports = UserModel;
