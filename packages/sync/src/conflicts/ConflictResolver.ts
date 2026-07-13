import { ConflictResolution, IConflictStrategy, ServerWinsStrategy, ClientWinsStrategy, DeferStrategy, RetryStrategy } from './ConflictStrategy';

export class ConflictResolver {
  private strategies = new Map<string, IConflictStrategy>();

  constructor() {
    this.strategies.set('ServerWins', new ServerWinsStrategy());
    this.strategies.set('ClientWins', new ClientWinsStrategy());
    this.strategies.set('Defer', new DeferStrategy());
    this.strategies.set('Retry', new RetryStrategy());
  }

  public registerStrategy(policyName: string, strategy: IConflictStrategy): void {
    this.strategies.set(policyName, strategy);
  }

  public resolve(inboundEvent: any, localAggregate: any): ConflictResolution {
    const policy = localAggregate.conflictPolicy || 'ServerWins';
    const strategy = this.strategies.get(policy) || this.strategies.get('ServerWins')!;
    return strategy.resolve(inboundEvent, localAggregate);
  }
}
