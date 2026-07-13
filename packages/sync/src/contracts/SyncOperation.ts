import { BoundedContext } from '../types';

export type SyncOperationStatus = 'PENDING' | 'SENDING' | 'SENT' | 'ACKNOWLEDGED' | 'COMPLETED' | 'DEAD_LETTER' | 'SYNCING' | 'ERROR' | 'SUCCESS' | 'CONFLICT' | 'ARCHIVED';

export class SyncOperation {
  public status: SyncOperationStatus;
  public attempts: number;
  public lastError?: string;
  public updatedAt: number;

  constructor(
    public readonly id: string,
    public readonly aggregateId: string,
    public readonly aggregateType: string,
    public readonly operationType: string,
    public readonly payload: any,
    public readonly version: number,
    public readonly tenantId: string,
    public readonly deviceId: string,
    status: SyncOperationStatus,
    public readonly createdAt: number,
    attempts: number = 0,
    public readonly metadata: Readonly<Record<string, unknown>> = {},
    public readonly dependsOnOperation?: string,
    public readonly idempotencyKey?: string,
    public readonly context?: BoundedContext,
    updatedAt: number = Date.now(),
    lastError?: string
  ) {
    this.status = status;
    this.attempts = attempts;
    this.updatedAt = updatedAt;
    this.lastError = lastError;
  }

  public markSending(): void {
    this.status = 'SENDING';
    this.attempts++;
    this.updatedAt = Date.now();
  }

  public markSent(): void {
    this.status = 'SENT';
    this.updatedAt = Date.now();
  }

  public markAcknowledged(): void {
    this.status = 'ACKNOWLEDGED';
    this.updatedAt = Date.now();
  }

  public markCompleted(): void {
    this.status = 'COMPLETED';
    this.updatedAt = Date.now();
  }

  public markFailed(error: string, maxAttempts: number): void {
    this.lastError = error;
    this.updatedAt = Date.now();
    if (this.attempts >= maxAttempts) {
      this.status = 'DEAD_LETTER';
    } else {
      this.status = 'PENDING';
    }
  }
}
