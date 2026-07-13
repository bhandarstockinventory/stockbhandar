import { AggregateRoot, ConflictPolicy } from '@app/platform';

export interface CustomerState {
  // Tenant
  businessId: number;

  // Core Identity
  firstName: string;
  lastName: string;
  phone?: string;
  email?: string;

  // Business Identity
  customerNumber: string;
  taxId?: string;
  type: 'INDIVIDUAL' | 'BUSINESS';

  // Commercial
  creditLimit: number;
  storeCredit: number;
  loyaltyTier: string;
  lifetimeValue: number;

  // Metadata
  tags: string[];
  preferredStoreId?: string;
  preferredLanguage?: string;
}

export class CustomerAggregate implements AggregateRoot<CustomerState> {
  public version: number = 1;
  public isDeleted: boolean = false;
  public createdAt: number;
  public updatedAt: number;
  private events: any[] = [];

  constructor(
    public id: string,
    public state: CustomerState,
    public serverId?: string
  ) {
    this.createdAt = Date.now();
    this.updatedAt = Date.now();
  }

  static create(id: string, state: CustomerState): CustomerAggregate {
    const customer = new CustomerAggregate(id, state);
    customer.events.push({
      id: crypto.randomUUID(),
      type: 'CustomerCreated',
      aggregateId: id,
      aggregateType: 'Customer',
      context: 'CRM',
      payload: state,
      timestamp: Date.now(),
      version: 1
    });
    return customer;
  }

  static reconstitute(data: CustomerState & { id: string, version?: number }): CustomerAggregate {
    const { id, version, ...state } = data;
    const customer = new CustomerAggregate(id, state as CustomerState);
    customer.version = version || 1;
    return customer;
  }

  updateProfile(updates: Partial<Pick<CustomerState, 'firstName' | 'lastName' | 'phone' | 'email' | 'taxId' | 'type' | 'tags' | 'preferredStoreId' | 'preferredLanguage'>>) {
    this.state = { ...this.state, ...updates };
    this.updatedAt = Date.now();
    this.events.push({
      id: crypto.randomUUID(),
      type: 'CustomerProfileUpdated',
      aggregateId: this.id,
      aggregateType: 'Customer',
      context: 'CRM',
      payload: updates,
      timestamp: Date.now(),
      version: this.version + 1
    });
    this.version++;
  }

  addNote(content: string, authorId: number) {
    this.updatedAt = Date.now();
    this.events.push({
      id: crypto.randomUUID(),
      type: 'CustomerNoteAdded',
      aggregateId: this.id,
      aggregateType: 'Customer',
      context: 'CRM',
      payload: { content, authorId },
      timestamp: Date.now(),
      version: this.version + 1
    });
    this.version++;
  }

  getDomainEvents() { return this.events; }
  clearDomainEvents() { this.events = []; }
  toSnapshot(): CustomerState { return { ...this.state }; }
  
  conflictPolicy(): ConflictPolicy {
    return 'ClientWins';
  }
}
