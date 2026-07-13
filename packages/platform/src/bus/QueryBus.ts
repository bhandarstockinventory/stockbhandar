import { Query } from '@app/shared';
import { IQueryHandler, QueryHandler, Middleware } from './HandlerInterfaces';
import { PipelineContext } from './PipelineContext';
import { CancellationToken } from './CancellationToken';

type QueryConstructor<Q extends Query> = new (...args: any[]) => Q;
type QueryKey = QueryConstructor<any> | string;

export class QueryBus {
  private readonly handlers = new Map<
    QueryKey,
    IQueryHandler<any, any> | QueryHandler<any, any>
  >();
  private readonly middlewares: Middleware<Query, any>[] = [];

  public register<Q extends Query, R>(
    queryKey: QueryConstructor<Q> | string,
    handler: IQueryHandler<Q, R> | QueryHandler<Q, R>
  ): void {
    if (!queryKey) {
      throw new Error("Query key cannot be null or undefined");
    }
    if (!handler) {
      throw new Error("Query handler instance cannot be null or undefined");
    }
    if (this.handlers.has(queryKey)) {
      throw new Error(
        `Query handler for ${
          typeof queryKey === 'function' ? queryKey.name : queryKey
        } is already registered.`
      );
    }
    this.handlers.set(queryKey, handler);
  }

  public use(middleware: Middleware<Query, any>): void {
    if (!middleware) {
      throw new Error("Middleware cannot be null or undefined");
    }
    this.middlewares.push(middleware);
  }

  public async ask<Q extends Query, R = any>(
    query: Q,
    contextOverride?: Partial<Omit<PipelineContext<Q>, 'message'>>
  ): Promise<R> {
    if (!query) {
      throw new Error("Query message cannot be null or undefined");
    }
    const queryCls = Object.getPrototypeOf(query).constructor;
    let handler = this.handlers.get(queryCls);
    if (!handler && typeof query.type === 'string') {
      handler = this.handlers.get(query.type);
    }

    if (!handler) {
      throw new Error(
        `No handler registered for query: ${query.type || queryCls.name || 'AnonymousQuery'}`
      );
    }

    // Build context
    const context: PipelineContext<Q> = {
      message: query,
      requestId: contextOverride?.requestId || 'req-' + Math.random().toString(36).substring(2, 11),
      correlationId:
        contextOverride?.correlationId ||
        query.id ||
        'corr-' + Math.random().toString(36).substring(2, 11),
      causationId: contextOverride?.causationId,
      tenantId: contextOverride?.tenantId,
      userId: contextOverride?.userId,
      timestamp: query.timestamp || new Date(),
      cancellationToken: contextOverride?.cancellationToken || new CancellationToken(),
      metadata: contextOverride?.metadata || {},
    };

    let index = 0;
    const next = async (): Promise<R> => {
      if (index < this.middlewares.length) {
        const mw = this.middlewares[index++];
        return mw(context, next) as Promise<R>;
      }
      if (typeof (handler as any).handle === 'function') {
        return (handler as any).handle(query, context);
      } else if (typeof (handler as any).execute === 'function') {
        return (handler as any).execute(query);
      } else {
        throw new Error(
          `Handler for ${
            typeof queryCls === 'function' ? queryCls.name : 'query'
          } does not implement handle or execute.`
        );
      }
    };

    return next();
  }
}
