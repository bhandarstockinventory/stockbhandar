const connectionString = process.env.DATABASE_PUBLIC_URL || process.env.DATABASE_URL;

let pool;

if (connectionString) {
  const { Pool } = require('pg');
  pool = new Pool({
    connectionString,
    ssl: connectionString && (connectionString.includes('railway') || connectionString.includes('rlwy.net'))
      ? { rejectUnauthorized: false }
      : false,
  });

  pool.on('error', (err) => {
    console.error('Unexpected PostgreSQL pool error:', err);
    process.exit(-1);
  });
} else {
  console.log("No remote DATABASE_URL found. Initializing local PGlite (PostgreSQL WASM)...");
  const { PGlite } = require('@electric-sql/pglite');
  const path = require('path');
  const fs = require('fs');

  const dbDir = path.resolve(__dirname, '../db/pglite_db');

  // Ensure the directory exists
  if (!fs.existsSync(dbDir)) {
    fs.mkdirSync(dbDir, { recursive: true });
  }

  const db = new PGlite(dbDir);
  let initPromise;

  const initDb = async () => {
    try {
      // Query the underlying db directly to avoid waiting on initPromise recursively
      const check = await db.query("SELECT 1 FROM information_schema.tables WHERE table_name = 'businesses'");
      if (check.rows.length === 0) {
        console.log("Local database empty. Initializing schema...");
        const schemaSql = fs.readFileSync(path.resolve(__dirname, '../db/schema.sql'), 'utf8');
        await db.exec(schemaSql);
        console.log("Database schema initialized.");

        console.log("Seeding initial database data...");
        const seedSql = fs.readFileSync(path.resolve(__dirname, '../db/seed.sql'), 'utf8');
        await db.exec(seedSql);
        console.log("Database seeded successfully.");
      } else {
        console.log("Local PGlite database is already initialized.");
      }
    } catch (err) {
      console.error("Error during PGlite database initialization:", err);
    }
  };

  initPromise = initDb();

  // Helper helper to handle query execution on PGlite (including multi-statement scripts)
  const executeQuery = async (sql, params) => {
    await initPromise; // Wait for schema initialization and seeding to complete
    const hasSemicolons = (sql.match(/;/g) || []).length > 1;
    if (!params && hasSemicolons) {
      await db.exec(sql);
      return { rows: [], rowCount: 0 };
    }
    const result = await db.query(sql, params);
    return {
      rows: result.rows,
      rowCount: result.affectedRows ?? result.rows.length
    };
  };

  // Mock the pg Pool interface
  pool = {
    async query(sql, params) {
      return executeQuery(sql, params);
    },
    async connect() {
      return {
        query: async (sql, params) => {
          return executeQuery(sql, params);
        },
        release() {}
      };
    },
    on(event, callback) {
      // No-op
    }
  };
}

module.exports = pool;
