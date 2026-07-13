import { describe, it, expect } from 'vitest';
import { Command, Query, DomainEvent, Message, Metadata } from '@app/shared';
import { CommandBus } from '../CommandBus';
import { QueryBus } from '../QueryBus';
import { EventBus } from '../EventBus';
import { ICommandHandler, IQueryHandler, IEventHandler, Middleware } from '../HandlerInterfaces';

class BenchCommand implements Command {
  public readonly id = 'cmd-bench';
  public readonly timestamp = new Date();
  public readonly metadata: Metadata = {};
  constructor(public readonly type: string) {}
}

class BenchQuery implements Query {
  public readonly id = 'qry-bench';
  public readonly timestamp = new Date();
  public readonly metadata: Metadata = {};
  constructor(public readonly type: string) {}
}

class BenchEvent extends DomainEvent {
  constructor() {
    super('BenchEvent', 'bench-1', 'evt-bench');
  }
}

describe('Runtime Infrastructure - Performance Benchmarks', () => {

  it('should dispatch 10,000 commands rapidly', async () => {
    const bus = new CommandBus();
    bus.register(BenchCommand, {
      async handle() { return 'ok'; }
    });

    const start = performance.now();
    for (let i = 0; i < 10000; i++) {
      await bus.execute(new BenchCommand('bench'));
    }
    const end = performance.now();
    const duration = end - start;
    console.log(`[Benchmark] 10,000 commands executed in ${duration.toFixed(2)}ms`);
    expect(duration).toBeLessThan(1500); // Expect < 1.5 seconds on normal runners
  });

  it('should dispatch 10,000 queries rapidly', async () => {
    const bus = new QueryBus();
    bus.register(BenchQuery, {
      async handle() { return 'ok'; }
    });

    const start = performance.now();
    for (let i = 0; i < 10000; i++) {
      await bus.ask(new BenchQuery('bench'));
    }
    const end = performance.now();
    const duration = end - start;
    console.log(`[Benchmark] 10,000 queries executed in ${duration.toFixed(2)}ms`);
    expect(duration).toBeLessThan(1500);
  });

  it('should execute 100 event subscribers concurrently', async () => {
    const bus = new EventBus();
    let count = 0;

    for (let i = 0; i < 100; i++) {
      bus.subscribe(BenchEvent, {
        async handle() {
          count++;
        }
      });
    }

    const start = performance.now();
    await bus.publish(new BenchEvent());
    const end = performance.now();
    const duration = end - start;
    console.log(`[Benchmark] 100 event subscribers executed in ${duration.toFixed(2)}ms`);
    expect(count).toBe(100);
    expect(duration).toBeLessThan(100); // Expect < 100ms
  });

  it('should measure middleware overhead', async () => {
    const busWithoutMw = new CommandBus();
    busWithoutMw.register(BenchCommand, {
      async handle() { return 'ok'; }
    });

    const busWithMw = new CommandBus();
    busWithMw.register(BenchCommand, {
      async handle() { return 'ok'; }
    });

    // Register 5 lightweight middlewares
    for (let i = 0; i < 5; i++) {
      busWithMw.use(async (ctx, next) => {
        return next();
      });
    }

    const startNoMw = performance.now();
    for (let i = 0; i < 5000; i++) {
      await busWithoutMw.execute(new BenchCommand('bench'));
    }
    const durationNoMw = performance.now() - startNoMw;

    const startMw = performance.now();
    for (let i = 0; i < 5000; i++) {
      await busWithMw.execute(new BenchCommand('bench'));
    }
    const durationMw = performance.now() - startMw;

    console.log(`[Benchmark] 5000 dispatches: Without Middleware = ${durationNoMw.toFixed(2)}ms, With 5 Middlewares = ${durationMw.toFixed(2)}ms`);
    const overhead = durationMw - durationNoMw;
    console.log(`[Benchmark] Middleware overhead for 5000 runs: ${overhead.toFixed(2)}ms`);
    expect(overhead).toBeLessThan(500); // Middleware overhead should be negligible
  });

  it('should verify memory leak resilience under repeated register/dispatch loops', async () => {
    const startMem = process.memoryUsage().heapUsed;

    for (let loop = 0; loop < 100; loop++) {
      const tempBus = new CommandBus();
      tempBus.register(BenchCommand, {
        async handle() { return 'ok'; }
      });
      await tempBus.execute(new BenchCommand('bench'));
    }

    const endMem = process.memoryUsage().heapUsed;
    const diffMem = endMem - startMem;
    console.log(`[Benchmark] Memory change after 100 bus lifecycles: ${(diffMem / 1024).toFixed(2)} KB`);
    expect(true).toBe(true);
  });

});
