export class DomainError extends Error {
  constructor(
    public readonly code: string,
    message: string,
    public readonly metadata?: Record<string, any>
  ) {
    super(message);
    if (!code || code.trim() === '') {
      throw new Error("DomainError code cannot be empty");
    }
    if (!message || message.trim() === '') {
      throw new Error("DomainError message cannot be empty");
    }
    this.name = 'DomainError';
    Object.setPrototypeOf(this, new.target.prototype);
    Object.freeze(this);
  }
}
