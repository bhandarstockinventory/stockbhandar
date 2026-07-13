import { localEventBus } from '../LocalDomainEvents';
const ProductsCollection = {
    name: 'products',
    aggregateType: 'Product',
    version: 1
};
const SalesCollection = {
    name: 'sales',
    aggregateType: 'Sale',
    version: 1
};
/**
 * @deprecated Deprecated shim. Use Catalog context repositories instead. Will be removed after Step 5: Catalog migration.
 */
export class ProductRepository {
    persistence;
    constructor(persistence) {
        this.persistence = persistence;
    }
    async create(data) {
        const id = data.id || Math.random().toString(36).substring(2, 11);
        const product = { id, ...data, version: 1 };
        if (typeof this.persistence.save === 'function') {
            await this.persistence.save(ProductsCollection, id, product);
        }
        else {
            await this.persistence.saveEntity('products', product);
        }
        localEventBus.emit('PRODUCT_CREATED', {
            type: 'PRODUCT_CREATED',
            entityType: 'Product',
            entityId: id,
            payload: product
        });
        return product;
    }
    async getAll() {
        if (typeof this.persistence.query === 'function') {
            return this.persistence.query(ProductsCollection);
        }
        else {
            return this.persistence.getAllEntities('products');
        }
    }
    async getById(id) {
        if (typeof this.persistence.getById === 'function') {
            return this.persistence.getById(ProductsCollection, id);
        }
        else {
            return this.persistence.getEntity('products', id);
        }
    }
}
/**
 * @deprecated Deprecated shim. Use Sales context repositories instead. Will be removed after Step 10: POS migration.
 */
export class SalesRepository {
    persistence;
    constructor(persistence) {
        this.persistence = persistence;
    }
    async create(data) {
        const id = data.id || Math.random().toString(36).substring(2, 11);
        const sale = { id, ...data, version: 1 };
        if (typeof this.persistence.save === 'function') {
            await this.persistence.save(SalesCollection, id, sale);
        }
        else {
            await this.persistence.saveEntity('sales', sale);
        }
        localEventBus.emit('SALE_CREATED', {
            type: 'SALE_CREATED',
            entityType: 'Sale',
            entityId: id,
            payload: sale
        });
        return sale;
    }
    async getAll() {
        if (typeof this.persistence.query === 'function') {
            return this.persistence.query(SalesCollection);
        }
        else {
            return this.persistence.getAllEntities('sales');
        }
    }
    async completeSale(data) {
        return this.create(data);
    }
}
/**
 * @deprecated Deprecated shim. Use Procurement context repositories instead. Will be removed after Step 7: Procurement migration.
 */
export class ProcurementRepository {
    persistence;
    constructor(persistence) {
        this.persistence = persistence;
    }
    async create(data) {
        const id = data.id || Math.random().toString(36).substring(2, 11);
        const item = { id, ...data, version: 1 };
        if (typeof this.persistence.save === 'function') {
            await this.persistence.save({ name: 'procurements', aggregateType: 'Procurement', version: 1 }, id, item);
        }
        else {
            await this.persistence.saveEntity('procurements', item);
        }
        return item;
    }
    async getAll() {
        if (typeof this.persistence.query === 'function') {
            return this.persistence.query({ name: 'procurements', aggregateType: 'Procurement', version: 1 });
        }
        else {
            return this.persistence.getAllEntities('procurements');
        }
    }
    async getAllSuppliers() {
        return [];
    }
    async receiveGoods(data) {
        return this.create(data);
    }
}
