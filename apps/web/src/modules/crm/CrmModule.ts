import { createRetailModule } from '../../framework/ModuleSDK';
import { Users, UserPlus } from 'lucide-react';
import { CustomerDirectoryProjection, CustomerTimelineProjection } from '@app/crm';
import { commandBus } from '@app/platform';



// Singletons for UI
export const directoryProjection = new CustomerDirectoryProjection();
export const timelineProjection = new CustomerTimelineProjection();

export const CrmModule = createRetailModule({
  id: 'crm-module',
  name: 'CRM',
  
  routes: [],

  navigation: [
    {
      id: 'nav-crm',
      label: 'Customers',
      path: '/crm',
      icon: Users,
      permission: 'customer:view'
    }
  ],

  shortcuts: [
    {
      id: 'crm-add-customer',
      key: 'c', // e.g. "c" for customer
      action: () => document.dispatchEvent(new CustomEvent('open-customer-drawer')),
      description: 'Add new customer',
      context: '/crm'
    }
  ],

  commandPalette: [
    {
      id: 'cmd-add-customer',
      title: 'Add New Customer',
      action: () => document.dispatchEvent(new CustomEvent('open-customer-drawer')),
      shortcutHint: 'C'
    }
  ],

  projections: [directoryProjection, timelineProjection],

  permissions: [
    'customer:view',
    'customer:create',
    'customer:update',
    'customer:notes'
  ],

  searchProviders: [
    {
      id: 'customer-search',
      search: async (query: string) => {
        const all = directoryProjection.getAll();
        const lowerQuery = query.toLowerCase();
        
        return all
          .filter(c => 
            c.name.toLowerCase().includes(lowerQuery) || 
            c.phone.includes(query) || 
            c.email.toLowerCase().includes(lowerQuery)
          )
          .map(c => ({
            id: c.id,
            title: c.name,
            subtitle: `${c.phone} | Tier: ${c.loyaltyTier}`,
            icon: Users,
            actions: [
              { label: 'Edit Profile', action: () => document.dispatchEvent(new CustomEvent('open-customer-drawer', { detail: { customerId: c.id, tab: 'overview' } })) },
              { label: 'Add Note', action: () => document.dispatchEvent(new CustomEvent('open-customer-drawer', { detail: { customerId: c.id, tab: 'notes' } })) },
              { label: 'Start New Sale', action: () => document.dispatchEvent(new CustomEvent('start-sale-with-customer', { detail: { customerId: c.id } })) }
            ]
          }));
      }
    }
  ],

  async init() {
    console.log('[CrmModule] Initialized via SDK');
    
    const { commandBus, eventBus } = await import('@app/platform');
    const { DexieCustomerRepository } = await import('../../db/repositories/DexieCustomerRepository');
    const { db } = await import('../../db/database');
    const { CustomerAggregate } = await import('@app/crm');
    
    const customerRepo = new DexieCustomerRepository();

    // Rehydrate
    const localCustomers = await db.customers.toArray();
    directoryProjection.loadInitialState(
      localCustomers.map(c => ({
        id: String(c.id),
        name: c.name,
        phone: c.phone || '',
        email: c.email || '',
        loyaltyTier: c.loyaltyTier || 'BRONZE',
        lifetimeValue: c.balance || 0
      }))
    );

    // The platform eventBus uses `{ type, payload }`
    const eventBusAdapter = {
      publish: async (type: string, payload: any) => {
        await eventBus.publish({ type, payload } as any);
      }
    };

    // Subscribe projections to EventBus
    eventBus.subscribe('CustomerCreated', async (evt) => {
      directoryProjection.handle(evt);
      timelineProjection.handle(evt);
    });
    eventBus.subscribe('CustomerProfileUpdated', async (evt) => {
      directoryProjection.handle(evt);
      timelineProjection.handle(evt);
    });
    eventBus.subscribe('CustomerNoteAdded', async (evt) => {
      timelineProjection.handle(evt);
    });

    commandBus.register('CreateCustomer', {
      execute: async (cmd: any) => {
        const payload = cmd.payload;
        const id = crypto.randomUUID();
        const state = {
          businessId: payload.businessId || 1,
          firstName: payload.firstName || '',
          lastName: payload.lastName || '',
          phone: payload.phone,
          email: payload.email,
          customerNumber: `CUST-${Date.now()}`,
          type: payload.type || 'INDIVIDUAL',
          creditLimit: 0,
          storeCredit: 0,
          loyaltyTier: 'BRONZE' as any,
          lifetimeValue: 0,
          tags: []
        };
        const aggregate = CustomerAggregate.create(id, state as any);
        
        await customerRepo.save(aggregate);
        const savedState = aggregate.state;
        
        return { success: true, id: aggregate.id || id };
      }
    });

    commandBus.register('UpdateCustomerProfile', {
      execute: async (cmd: any) => {
        const id = cmd.payload.customerId;
        const aggregate = await customerRepo.findById(id, 1);
        if (aggregate) {
          aggregate.updateProfile(cmd.payload.updates);
          await customerRepo.save(aggregate);
        }

        const evt = {
          type: 'CustomerProfileUpdated',
          payload: { id, updates: cmd.payload.updates },
          metadata: { eventId: crypto.randomUUID(), aggregateId: id, timestamp: Date.now() }
        };
        return { success: true };
      }
    });

    commandBus.register('AddCustomerNote', {
      execute: async (cmd: any) => {
        const id = cmd.payload.customerId;
        const aggregate = await customerRepo.findById(id, 1);
        if (aggregate) {
          aggregate.addNote(cmd.payload.content, cmd.payload.authorId || 1);
          await customerRepo.save(aggregate);
        }

        const evt = {
          type: 'CustomerNoteAdded',
          payload: { customerId: id, content: cmd.payload.content, authorId: 1 },
          metadata: { eventId: crypto.randomUUID(), aggregateId: id, timestamp: Date.now() }
        };
        return { success: true };
      }
    });
  }
});
