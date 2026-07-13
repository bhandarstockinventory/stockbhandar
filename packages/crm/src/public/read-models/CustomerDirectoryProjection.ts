import { BaseProjection, DomainEvent } from '@app/platform';

export interface CustomerDirectoryEntry {
  id: string;
  name: string;
  phone: string;
  email: string;
  loyaltyTier: string;
  lifetimeValue: number;
}

export class CustomerDirectoryProjection extends BaseProjection {
  private view: Map<string, CustomerDirectoryEntry> = new Map();

  constructor() {
    super('CustomerDirectoryProjection');
  }

  loadInitialState(customers: CustomerDirectoryEntry[]) {
    this.view.clear();
    for (const c of customers) {
      this.view.set(c.id, c);
    }
  }

  async handle(event: DomainEvent): Promise<void> {
    const payload = event.payload as any;

    const aggId = event.metadata?.aggregateId || (event as any).aggregateId;

    if (event.type === 'CustomerCreated') {
      this.view.set(aggId, {
        id: aggId,
        name: `${payload.firstName} ${payload.lastName}`.trim(),
        phone: payload.phone || '',
        email: payload.email || '',
        loyaltyTier: 'BRONZE',
        lifetimeValue: 0
      });
    }

    if (event.type === 'CustomerProfileUpdated') {
      const entry = this.view.get(aggId);
      if (entry) {
        if (payload.firstName || payload.lastName) {
           const f = payload.firstName ?? entry.name.split(' ')[0];
           const l = payload.lastName ?? entry.name.split(' ').slice(1).join(' ');
           entry.name = `${f} ${l}`.trim();
        }
        if (payload.phone) entry.phone = payload.phone;
        if (payload.email) entry.email = payload.email;
      }
    }
  }

  async rebuild(): Promise<void> {
    this.view.clear();
  }

  getAll(): CustomerDirectoryEntry[] {
    return Array.from(this.view.values());
  }

  getById(id: string): CustomerDirectoryEntry | undefined {
    return this.view.get(id);
  }
}
