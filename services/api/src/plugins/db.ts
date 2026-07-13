import { PGlite } from '@electric-sql/pglite';
import path from 'path';
import fp from 'fastify-plugin';

export interface DbPool {
  query: (text: string, params?: any[]) => Promise<{ rows: any[] }>;
}

declare module 'fastify' {
  interface FastifyInstance {
    dbPool: DbPool;
  }
}

export default fp(async (fastify, opts) => {
  // Use the exact same local folder as the V1 Express app!
  const dbDir = path.resolve(__dirname, '../../../../packages/database/local_db');
  
  const pglite = new PGlite(dbDir);
  await pglite.waitReady;

  const dbPool: DbPool = {
    async query(text: string, params: any[] = []) {
      return pglite.query(text, params);
    }
  };

  fastify.decorate('dbPool', dbPool);
  fastify.log.info(`[DB] Connected to shared PGlite at ${dbDir}`);
});
