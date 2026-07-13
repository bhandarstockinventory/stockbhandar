// @ts-nocheck
import { ICustomerRepository, CustomerAggregate } from '@app/crm';
import { db, customers, customer_ledger, eq, and, sql, sum, ilike, or } from '@app/database';

export class PgCustomerRepository implements ICustomerRepository {
  async save(customer: CustomerAggregate): Promise<CustomerAggregate> {
    throw new Error('save() is deprecated. Backend uses upsertSnapshot() as Event Consumer.');
  }

  async upsertSnapshot(state: any): Promise<void> {
    const customerId = state.id || state.customerId;
    const existing = await db.select().from(customers).where(eq(customers.id, customerId));
    
    // In Phase 4, backend receives firstName and lastName sometimes in state, or full name.
    const fullName = state.name || `${state.firstName || ''} ${state.lastName || ''}`.trim();
    
    if (existing.length > 0) {
      await db.update(customers).set({
        name: fullName,
        phone: state.phone || '',
        email: state.email || '',
        isActive: state.isActive ?? true,
        updatedAt: new Date(),
      }).where(eq(customers.id, customerId));
    } else {
      await db.insert(customers).values({
        id: customerId,
        businessId: state.businessId || 1,
        name: fullName,
        phone: state.phone || '',
        email: state.email || '',
        isActive: state.isActive ?? true,
      });
    }
  }

  async findById(id: string, businessId: number): Promise<CustomerAggregate | null> {
    const result = await db.query.customers.findFirst({
      where: and(eq(customers.id, id), eq(customers.businessId, businessId)),
    });

    if (!result) return null;
    return this.mapToAggregate(result);
  }

  async search(businessId: number, query?: string): Promise<CustomerAggregate[]> {
    const conditions = [eq(customers.businessId, businessId)];
    
    if (query) {
      conditions.push(or(
        ilike(customers.name, `%${query}%`),
        ilike(customers.phone, `%${query}%`)
      ) as any);
    }

    const results = await db.query.customers.findMany({
      where: and(...conditions),
      limit: 50,
    });

    return results.map((r: any) => this.mapToAggregate(r));
  }

  async getCustomerBalance(id: string, businessId: number): Promise<number> {
    const result = await db
      .select({ total: sum(customer_ledger.amount) })
      .from(customer_ledger)
      .where(and(eq(customer_ledger.customerId, id), eq(customer_ledger.businessId, businessId)));

    return result[0]?.total ? parseFloat(result[0].total as string) : 0;
  }

  private mapToAggregate(row: any): CustomerAggregate {
    const parts = (row.name || '').split(' ');
    const firstName = parts[0] || '';
    const lastName = parts.slice(1).join(' ') || '';

    return CustomerAggregate.reconstitute({
      id: row.id.toString(),
      businessId: row.businessId,
      firstName,
      lastName,
      phone: row.phone,
      email: row.email,
      isActive: row.isActive,
      customerNumber: row.id.toString(),
      type: 'INDIVIDUAL',
      creditLimit: 0,
      storeCredit: 0,
      loyaltyTier: 'STANDARD',
      lifetimeValue: 0,
      tags: []
    });
  }
}
