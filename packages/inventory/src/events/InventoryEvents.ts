import { DomainEvent } from '@app/shared';

export class StockAdjusted extends DomainEvent {
  constructor(id: string, public readonly changeDecimal: number, public readonly decision: string) {
    super('StockAdjusted', id, crypto.randomUUID());
  }
}

export class StockItemCreated extends DomainEvent {
  constructor(id: string, public readonly tenantId: string, public readonly productId: string) {
    super('StockItemCreated', id, crypto.randomUUID());
  }
}

export class NegativeStockWarningRaised extends DomainEvent {
  constructor(id: string, public readonly changeDecimal: number) {
    super('NegativeStockWarningRaised', id, crypto.randomUUID());
  }
}

export class ReservationCreated extends DomainEvent {
  constructor(id: string, public readonly stockItemId: string, public readonly quantityDecimal: number) {
    super('ReservationCreated', id, crypto.randomUUID());
  }
}

export class ReservationReleased extends DomainEvent {
  constructor(id: string) {
    super('ReservationReleased', id, crypto.randomUUID());
  }
}

export class ReservationCancelled extends DomainEvent {
  constructor(id: string) {
    super('ReservationCancelled', id, crypto.randomUUID());
  }
}

export class ReservationFulfilled extends DomainEvent {
  constructor(id: string) {
    super('ReservationFulfilled', id, crypto.randomUUID());
  }
}

export class ReservationExpired extends DomainEvent {
  constructor(id: string) {
    super('ReservationExpired', id, crypto.randomUUID());
  }
}

export class LedgerEntryCreated extends DomainEvent {
  constructor(id: string, public readonly productId: string, public readonly quantityDecimal: number) {
    super('LedgerEntryCreated', id, crypto.randomUUID());
  }
}

export class StockBelowThreshold extends DomainEvent {
  constructor(id: string, public readonly availableDecimal: number, public readonly thresholdDecimal: number) {
    super('StockBelowThreshold', id, crypto.randomUUID());
  }
}
