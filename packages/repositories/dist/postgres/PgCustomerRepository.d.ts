import { ICustomerRepository, CustomerAggregate } from '@app/crm';
export declare class PgCustomerRepository implements ICustomerRepository {
    save(customer: CustomerAggregate): Promise<CustomerAggregate>;
    upsertSnapshot(state: any): Promise<void>;
    findById(id: string, businessId: number): Promise<CustomerAggregate | null>;
    search(businessId: number, query?: string): Promise<CustomerAggregate[]>;
    getCustomerBalance(id: string, businessId: number): Promise<number>;
    private mapToAggregate;
}
//# sourceMappingURL=PgCustomerRepository.d.ts.map