require('dotenv').config();
const pool = require('./config/db');

async function run() {
  try {
    await pool.query("ALTER TABLE products ADD COLUMN IF NOT EXISTS category VARCHAR(100) DEFAULT 'General'");
    console.log("Success: Added category column to products table.");
  } catch (error) {
    console.error("Error adding category column:", error.message);
  } finally {
    process.exit(0);
  }
}

run();
