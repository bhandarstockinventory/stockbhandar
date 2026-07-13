export class AggregateException extends Error {
  constructor(
    public readonly errors: ReadonlyArray<Error>,
    public readonly failedHandlers: ReadonlyArray<string>,
    public readonly event: any,
    public readonly timestamp: Date = new Date()
  ) {
    super(
      `AggregateException: ${errors.length} handlers failed. Errors: ${errors.map(e => e.message).join(' | ')}`
    );
    this.name = 'AggregateException';
    Object.setPrototypeOf(this, new.target.prototype);
    Object.freeze(this);
  }
}
