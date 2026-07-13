import { describe, it, expect } from 'vitest';
import { Command, Query, DomainEvent, Message, Metadata } from '@app/shared';
import { CommandBus } from '../CommandBus';
import { QueryBus } from '../QueryBus';
import { EventBus } from '../EventBus';
import { ICommandHandler, IQueryHandler, IEventHandler, Middleware } from '../HandlerInterfaces';
import { CancellationToken, CancellationTokenSource } from '../CancellationToken';
import { AggregateException } from '../AggregateException';

// Dummy Message implementations
class TestCommand implements Command {
  public readonly id = 'cmd-123';
  public readonly timestamp = new Date();
  public readonly metadata: Metadata = {};
  constructor(public readonly type: string, public readonly value: string) {}
}

class TestQuery implements Query {
  public readonly id = 'qry-123';
  public readonly timestamp = new Date();
  public readonly metadata: Metadata = {};
  constructor(public readonly type: string, public readonly key: string) {}
}

class TestEvent extends DomainEvent {
  constructor(aggregateId: string, public readonly payload: string, eventId: string) {
    super('TestEvent', aggregateId, eventId);
  }
}

// Handlers
class TestCommandHandler implements ICommandHandler<TestCommand, string> {
  async handle(command: TestCommand): Promise<string> {
    return `handled: ${command.value}`;
  }
}

class TestQueryHandler implements IQueryHandler<TestQuery, string> {
  async handle(query: TestQuery): Promise<string> {
    return `result: ${query.key}`;
  }
}

class TestEventHandler implements IEventHandler<TestEvent> {
  public handledPayloads: string[] = [];
  async handle(event: TestEvent): Promise<void> {
    this.handledPayloads.push(event.payload);
  }
}

class ThrowingEventHandler implements IEventHandler<TestEvent> {
  constructor(private readonly message: string) {}
  async handle(): Promise<void> {
    throw new Error(this.message);
  }
}

describe('Runtime Infrastructure - CQRS Buses', () => {

  describe('CommandBus', () => {
    it('should register and execute a command successfully', async () => {
      const bus = new CommandBus();
      const handler = new TestCommandHandler();
      bus.register(TestCommand, handler);

      const result = await bus.execute(new TestCommand('create', 'Alice'));
      expect(result).toBe('handled: Alice');
    });

    it('should throw an error on duplicate registration', () => {
      const bus = new CommandBus();
      const handler = new TestCommandHandler();
      bus.register(TestCommand, handler);
      expect(() => bus.register(TestCommand, handler)).toThrow('already registered');
    });

    it('should throw an error on missing handler execution', async () => {
      const bus = new CommandBus();
      await expect(bus.execute(new TestCommand('create', 'Alice'))).rejects.toThrow('No handler registered');
    });

    it('should enforce execution via Onion middleware chain (A -> B -> handler -> B -> A)', async () => {
      const bus = new CommandBus();
      bus.register(TestCommand, new TestCommandHandler());

      const order: string[] = [];

      const middlewareA: Middleware<TestCommand, string> = async (context, next) => {
        order.push('A_START');
        const res = await next();
        order.push('A_END');
        return res;
      };

      const middlewareB: Middleware<TestCommand, string> = async (context, next) => {
        order.push('B_START');
        const res = await next();
        order.push('B_END');
        return res;
      };

      bus.use(middlewareA);
      bus.use(middlewareB);

      const result = await bus.execute(new TestCommand('create', 'Bob'));
      expect(result).toBe('handled: Bob');
      expect(order).toEqual(['A_START', 'B_START', 'B_END', 'A_END']);
    });
  });

  describe('QueryBus', () => {
    it('should register and execute queries successfully', async () => {
      const bus = new QueryBus();
      bus.register(TestQuery, new TestQueryHandler());

      const result = await bus.ask(new TestQuery('lookup', 'user_1'));
      expect(result).toBe('result: user_1');
    });

    it('should reject missing handlers', async () => {
      const bus = new QueryBus();
      await expect(bus.ask(new TestQuery('lookup', 'user_1'))).rejects.toThrow('No handler registered');
    });
  });

  describe('EventBus', () => {
    it('should execute multiple subscribers in parallel', async () => {
      const bus = new EventBus();
      const h1 = new TestEventHandler();
      const h2 = new TestEventHandler();

      bus.subscribe(TestEvent, h1);
      bus.subscribe(TestEvent, h2);

      await bus.publish(new TestEvent('agg-1', 'data-1', 'evt-1'));
      expect(h1.handledPayloads).toEqual(['data-1']);
      expect(h2.handledPayloads).toEqual(['data-1']);
    });

    it('should complete silently if zero handlers are subscribed', async () => {
      const bus = new EventBus();
      await expect(bus.publish(new TestEvent('agg-1', 'data-1', 'evt-1'))).resolves.not.toThrow();
    });

    it('should run all handlers even if some fail, aggregating errors in AggregateException', async () => {
      const bus = new EventBus();
      const successHandler = new TestEventHandler();
      const failHandler1 = new ThrowingEventHandler('error 1');
      const failHandler2 = new ThrowingEventHandler('error 2');

      bus.subscribe(TestEvent, successHandler);
      bus.subscribe(TestEvent, failHandler1);
      bus.subscribe(TestEvent, failHandler2);

      let exception: AggregateException | undefined;
      try {
        await bus.publish(new TestEvent('agg-1', 'data-2', 'evt-2'));
      } catch (err: any) {
        exception = err;
      }

      expect(exception).toBeDefined();
      expect(exception).toBeInstanceOf(AggregateException);
      expect(exception?.errors.length).toBe(2);
      expect(exception?.failedHandlers).toContain('ThrowingEventHandler');
      expect(successHandler.handledPayloads).toEqual(['data-2']); // Success handler ran successfully!
    });
  });

  describe('Cancellation', () => {
    it('should propagate cancellation tokens and prevent execution', async () => {
      const bus = new CommandBus();
      const cts = new CancellationTokenSource();
      
      bus.register(TestCommand, {
        async handle(cmd, context) {
          context.cancellationToken.throwIfCancellationRequested();
          return 'ok';
        }
      });

      cts.cancel(); // Cancel source token

      await expect(
        bus.execute(new TestCommand('run', 'heavy-job'), { cancellationToken: cts.token })
      ).rejects.toThrow('Operation cancelled');
    });
  });

  describe('Context and Correlation IDs Propagation', () => {
    it('should propagate correlation tags correctly to the handlers', async () => {
      const bus = new CommandBus();
      let capturedContext: any = null;

      bus.register(TestCommand, {
        async handle(cmd, context) {
          capturedContext = context;
          return 'ok';
        }
      });

      await bus.execute(new TestCommand('run', 'track'), {
        requestId: 'req-999',
        correlationId: 'corr-888',
        causationId: 'cause-777',
        tenantId: 'tenant-666',
        userId: 'user-555'
      });

      expect(capturedContext).toBeDefined();
      expect(capturedContext.requestId).toBe('req-999');
      expect(capturedContext.correlationId).toBe('corr-888');
      expect(capturedContext.causationId).toBe('cause-777');
      expect(capturedContext.tenantId).toBe('tenant-666');
      expect(capturedContext.userId).toBe('user-555');
    });
  });

});
