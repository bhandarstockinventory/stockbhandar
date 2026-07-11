const pool = require('./config/db');

async function check() {
  try {
    const { rows: sessions } = await pool.query("SELECT * FROM pos_sessions");
    console.log("Sessions count:", sessions.length);
    console.log("Sessions:", JSON.stringify(sessions, null, 2));

    const { rows: active } = await pool.query("SELECT * FROM pos_sessions WHERE status = 'OPEN'");
    console.log("Active sessions:", JSON.stringify(active, null, 2));
  } catch (error) {
    console.error("Error querying db:", error.message);
  } finally {
    process.exit(0);
  }
}

check();
