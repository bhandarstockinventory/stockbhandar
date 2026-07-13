export * from './bus/CancellationToken';
export * from './bus/PipelineContext';
export * from './bus/AggregateException';
export * from './bus/HandlerInterfaces';
export * from './bus/CommandBus';
export * from './bus/QueryBus';
export * from './bus/EventBus';
export * from './persistence';
export * from './notifications/NotificationCenter';
export * from './search/SearchEngine';
export * from './domain/ValueObjects';
export * from './read-models/Projection';
export * from './services';

import { CommandBus } from './bus/CommandBus';
import { QueryBus } from './bus/QueryBus';
import { EventBus } from './bus/EventBus';

export const commandBus = new CommandBus();
export const queryBus = new QueryBus();
export const eventBus = new EventBus();

export type { Message, Command, Query } from '@app/shared';
export { DomainEvent } from '@app/shared';

export type {
  ICommandHandler,
  IQueryHandler,
  IEventHandler,
  CommandHandler,
  QueryHandler,
  EventHandler
} from './bus/HandlerInterfaces';
