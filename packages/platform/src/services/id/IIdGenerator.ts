export interface IIdGenerator {
  generateUuid(): string;
  generateCorrelationId(): string;
  generateRequestId(): string;
}
