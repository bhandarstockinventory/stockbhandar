import { PGlite } from '@electric-sql/pglite';
import { drizzle } from 'drizzle-orm/pglite';
import { migrate } from 'drizzle-orm/pglite/migrator';
import path from 'path';

async function main() {
  const dbDir = path.resolve(__dirname, '../local_db');
  console.log(`Migrating PGlite database at ${dbDir}...`);
  
  const client = new PGlite(dbDir);
  const db = drizzle(client);

  await migrate(db, { migrationsFolder: path.resolve(__dirname, 'migrations') });

  console.log('Migrations complete!');
  process.exit(0);
}

main().catch(e => {
  console.error('Migration failed:', e);
  process.exit(1);
});
