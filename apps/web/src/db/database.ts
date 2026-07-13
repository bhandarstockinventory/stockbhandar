import Dexie, { type Table } from 'dexie';
import type { SyncOperation } from '@app/sync';
import type { DomainEvent } from '@app/platform';
import type { ProductState } from '@app/inventory';
import type { SaleState } from '@app/sales';
import type { CustomerState } from '@app/crm';

export interface LocalProduct extends ProductState {
  id: string;
  stock?: number;
  _syncStatus: 'SYNCED' | 'PENDING' | 'ERROR';
}

export interface LocalSale extends SaleState {
  id: string; // SaleState doesn't have an id at the root in some definitions
  _syncStatus: 'SYNCED' | 'PENDING' | 'ERROR';
}

export interface LocalCustomer extends CustomerState {
  id: string;
  businessId: number;
  name: string;
  balance: number;
  _syncStatus: 'SYNCED' | 'PENDING' | 'ERROR';
}

export interface LocalInventoryMovement {
  id: string;
  productId: string;
  locationId: string;
  quantity: number;
  type: string;
  reason: string;
  createdAt: number;
  _syncStatus: 'SYNCED' | 'PENDING' | 'ERROR';
}

export interface LocalOutboxEvent extends DomainEvent {
  id: string; // unique ID for Dexie
  status: 'PENDING' | 'SYNCED' | 'FAILED';
  createdAt: number;
}

export interface KeyValueStore {
  key: string;
  value: string;
}

export class RetailDB extends Dexie {
  products!: Table<LocalProduct, string>;
  sales!: Table<LocalSale, string>;
  customers!: Table<LocalCustomer, string>;
  inventory_movements!: Table<LocalInventoryMovement, string>;
  outbox_events!: Table<LocalOutboxEvent, string>;
  sync_operations!: Table<SyncOperation, string>;
  kv_store!: Table<KeyValueStore, string>;

  constructor() {
    super('RetailOS_LocalDB_v5');
    this.version(1).stores({
      products: 'id, sku, categoryId, brandId, _syncStatus',
      sales: 'id, status, _syncStatus',
      customers: 'id, phone, email, _syncStatus',
      inventory_movements: 'id, [productId+locationId], productId, locationId, createdAt, _syncStatus',
      outbox_events: 'id, status, type, aggregateId, createdAt',
      sync_operations: 'id, entityType, entityId, status, context, createdAt',
      kv_store: 'key'
    });
  }
}

export const db = new RetailDB();
