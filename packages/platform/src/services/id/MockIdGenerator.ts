import { IIdGenerator } from './IIdGenerator';

export class MockIdGenerator implements IIdGenerator {
  private uuidCounter = 0;
  private corrCounter = 0;
  private reqCounter = 0;

  public generateUuid(): string {
    this.uuidCounter += 1;
    return `uuid-${this.uuidCounter}`;
  }

  public generateCorrelationId(): string {
    this.corrCounter += 1;
    return `corr-${this.corrCounter}`;
  }

  public generateRequestId(): string {
    this.reqCounter += 1;
    return `req-${this.reqCounter}`;
  }
}
