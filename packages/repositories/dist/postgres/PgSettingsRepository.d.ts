import { DbPool, SettingsRepository, Logger } from '../types';
export declare class PgSettingsRepository implements SettingsRepository {
    private pool;
    private logger?;
    constructor(pool: DbPool, logger?: Logger | undefined);
    getBusinessProfile(businessId: number): Promise<any>;
    updateBusinessProfile(businessId: number, data: any): Promise<any>;
    getSubscriptionDetails(businessId: number): Promise<any>;
    getPosSettings(businessId: number): Promise<any>;
    updatePosSettings(businessId: number, data: any): Promise<any>;
    getProductSettings(businessId: number): Promise<any>;
    updateProductSettings(businessId: number, data: any): Promise<any>;
    getInvoiceSettings(businessId: number): Promise<any>;
    updateInvoiceSettings(businessId: number, data: any): Promise<any>;
}
//# sourceMappingURL=PgSettingsRepository.d.ts.map