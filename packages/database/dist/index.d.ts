import { PGlite } from '@electric-sql/pglite';
import * as schema from "./schema";
export declare const db: import("drizzle-orm/pglite").PgliteDatabase<typeof schema> & {
    $client: PGlite;
};
export * from "./schema";
export { eq, and, or, ilike, sql, desc, asc, inArray, sum } from "drizzle-orm";
//# sourceMappingURL=index.d.ts.map