import { ValueObject } from '@app/shared';

export type StockStatus = 'AVAILABLE' | 'DAMAGED' | 'IN_TRANSIT' | 'EXPIRED';

export class StockDimensions extends ValueObject {
  constructor(
    public readonly locationId: string,
    public readonly batchNumber: string | null = null,
    public readonly serialNumber: string | null = null,
    public readonly status: StockStatus = 'AVAILABLE',
    public readonly binCode: string | null = null,
    public readonly expiryDate: number | null = null,
    public readonly ownerId: string | null = null,
    public readonly containerId: string | null = null,
    public readonly zoneId: string | null = null
  ) {
    super();
    if (!locationId) throw new Error('Location ID is required for stock dimensions.');
    
    // NOTE: Equality checks must use structural comparisons provided by the ValueObject base,
    // rather than using toKey() string evaluations.
  }

  public toKey(): string {
    return `${this.locationId}:${this.batchNumber || ''}:${this.serialNumber || ''}:${this.status}:${this.binCode || ''}:${this.ownerId || ''}:${this.containerId || ''}:${this.zoneId || ''}`;
  }
}
