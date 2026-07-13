import { PGlite } from '@electric-sql/pglite';
import { drizzle } from "drizzle-orm/pglite";
import * as schema from "./schema";
import path from "path";

// Initialize the database connection using PGlite
const dbDir = path.resolve(__dirname, '../local_db');
const client = new PGlite(dbDir);
export const db = drizzle(client, { schema });

// Re-export the schema
export * from "./schema";
export { eq, and, or, ilike, sql, desc, asc, inArray, sum } from "drizzle-orm";
