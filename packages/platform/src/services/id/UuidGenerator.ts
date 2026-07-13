import { IIdGenerator } from './IIdGenerator';

export class UuidGenerator implements IIdGenerator {
  public generateUuid(): string {
    return globalThis.crypto.randomUUID();
  }

  public generateCorrelationId(): string {
    return globalThis.crypto.randomUUID();
  }

  public generateRequestId(): string {
    return globalThis.crypto.randomUUID();
  }
}
