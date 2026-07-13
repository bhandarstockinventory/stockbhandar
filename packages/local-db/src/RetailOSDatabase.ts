import Dexie, { Table } from 'dexie';

export class RetailOSDatabase extends Dexie {
  // Sync Engine & Infrastructure Tables
  syncOperations!: Table<any, string>;
  idMappings!: Table<any, string>; // { localId, serverId, entityType }
  localSettings!: Table<any, string>;
  
  // Example domain tables (these will be expanded per Bounded Context)
  products!: Table<any, string>;
  inventory!: Table<any, string>;
  sales!: Table<any, string>;
  customers!: Table<any, string>;

  constructor() {
    super('RetailOSDatabase');
    
    // Define schema and migrations
    this.version(1).stores({
      syncOperations: 'id, status, context, type',
      idMappings: 'localId, serverId, entityType, [entityType+serverId]',
      localSettings: 'key',
      
      products: 'id, serverId, categoryId, isDeleted',
      inventory: 'id, productId, isDeleted',
      sales: 'id, customerId, status',
      customers: 'id, serverId, phone'
    });
  }
}

export const db = new RetailOSDatabase();
