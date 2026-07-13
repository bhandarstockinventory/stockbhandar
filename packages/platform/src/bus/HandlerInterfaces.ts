import { PipelineContext } from './PipelineContext';
import { Command, Query, DomainEvent, Message } from '@app/shared';

export interface ICommandHandler<TCommand extends Command = Command, TResult = any> {
  handle(command: TCommand, context: PipelineContext<TCommand>): Promise<TResult>;
}

export interface IQueryHandler<TQuery extends Query = Query, TResult = any> {
  handle(query: TQuery, context: PipelineContext<TQuery>): Promise<TResult>;
}

export interface IEventHandler<TEvent extends DomainEvent = DomainEvent> {
  handle(event: TEvent, context: PipelineContext<TEvent>): Promise<void>;
}

// Backward compatibility interfaces matching legacy execution signatures
export interface CommandHandler<C extends Command = Command, R = any> {
  execute(command: C): Promise<R>;
}

export interface QueryHandler<Q extends Query = Query, R = any> {
  execute(query: Q): Promise<R>;
}

export type EventHandler<E extends DomainEvent = DomainEvent> =
  | ((event: E) => Promise<void> | void)
  | { execute(event: E): Promise<void> };

export type Middleware<TMessage extends Message = Message, TResult = any> = (
  context: PipelineContext<TMessage>,
  next: () => Promise<TResult>
) => Promise<TResult>;

/**
 * Extension point for execution policies such as timeouts, retries, and priorities.
 */
export interface ExecutionPolicy {
  readonly timeoutMs?: number;
  readonly maxRetries?: number;
  readonly isIdempotent?: boolean;
  readonly priority?: 'low' | 'normal' | 'high';
}
