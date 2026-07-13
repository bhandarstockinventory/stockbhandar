export declare class PgSaleRepository {
    save(sale: any, tx?: any): Promise<any>;
    upsertSnapshot(state: any): Promise<void>;
    findById(id: string, businessId: any): Promise<any | null>;
    checkIdempotency(idempotencyKey: string): Promise<boolean>;
}
//# sourceMappingURL=PgSaleRepository.d.ts.map