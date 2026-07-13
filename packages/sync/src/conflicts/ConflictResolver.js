import { ServerWinsStrategy, ClientWinsStrategy, DeferStrategy, RetryStrategy } from './ConflictStrategy';
export class ConflictResolver {
    strategies = new Map();
    constructor() {
        this.strategies.set('ServerWins', new ServerWinsStrategy());
        this.strategies.set('ClientWins', new ClientWinsStrategy());
        this.strategies.set('Defer', new DeferStrategy());
        this.strategies.set('Retry', new RetryStrategy());
    }
    registerStrategy(policyName, strategy) {
        this.strategies.set(policyName, strategy);
    }
    resolve(inboundEvent, localAggregate) {
        const policy = localAggregate.conflictPolicy || 'ServerWins';
        const strategy = this.strategies.get(policy) || this.strategies.get('ServerWins');
        return strategy.resolve(inboundEvent, localAggregate);
    }
}
