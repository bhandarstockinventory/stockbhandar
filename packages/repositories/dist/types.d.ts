/**
 * Database abstraction types for constructor injection.
 *
 * Repositories depend on these interfaces, not on `pg` directly.
 * This enables swapping PostgreSQL for SQLite, PGlite, or test mocks.
 */
export interface QueryResult {
    rows: any[];
    rowCount: number;
}
export interface DbClient {
    query(sql: string, params?: any[]): Promise<QueryResult>;
    release(): void;
}
export interface DbPool {
    query(sql: string, params?: any[]): Promise<QueryResult>;
    connect(): Promise<DbClient>;
}
//# sourceMappingURL=types.d.ts.map