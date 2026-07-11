require('dotenv').config();
const bcrypt = require('bcrypt');
const pool = require('./config/db');

async function fix() {
  try {
    const hash = await bcrypt.hash('admin', 10);
    const res = await pool.query("UPDATE users SET password_hash = $1 WHERE phone = '0000000000'", [hash]);
    console.log('Fixed super admin password hash! Rows affected:', res.rowCount);
  } catch (e) {
    console.error('Error fixing password:', e);
  } finally {
    process.exit(0);
  }
}
fix();
