import { CustomerAggregate } from './CustomerAggregate';
export interface ICustomerRepository {
    save(customer: CustomerAggregate): Promise<CustomerAggregate>;
    findById(id: string, businessId: number): Promise<CustomerAggregate | null>;
    search(businessId: number, query?: string): Promise<CustomerAggregate[]>;
    getCustomerBalance(id: string, businessId: number): Promise<number>;
}
