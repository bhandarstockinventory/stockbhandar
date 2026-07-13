import { Command } from '@app/shared';
import { ICommandHandler, CommandHandler, Middleware } from './HandlerInterfaces';
import { PipelineContext } from './PipelineContext';
import { CancellationToken } from './CancellationToken';

type CommandConstructor<C extends Command> = new (...args: any[]) => C;
type CommandKey = CommandConstructor<any> | string;

export class CommandBus {
  private readonly handlers = new Map<
    CommandKey,
    ICommandHandler<any, any> | CommandHandler<any, any>
  >();
  private readonly middlewares: Middleware<Command, any>[] = [];

  public register<C extends Command, R>(
    commandKey: CommandConstructor<C> | string,
    handler: ICommandHandler<C, R> | CommandHandler<C, R>
  ): void {
    if (!commandKey) {
      throw new Error("Command key cannot be null or undefined");
    }
    if (!handler) {
      throw new Error("Command handler instance cannot be null or undefined");
    }
    if (this.handlers.has(commandKey)) {
      throw new Error(
        `Command handler for ${
          typeof commandKey === 'function' ? commandKey.name : commandKey
        } is already registered.`
      );
    }
    this.handlers.set(commandKey, handler);
  }

  public use(middleware: Middleware<Command, any>): void {
    if (!middleware) {
      throw new Error("Middleware cannot be null or undefined");
    }
    this.middlewares.push(middleware);
  }

  public async execute<C extends Command, R = any>(
    command: C,
    contextOverride?: Partial<Omit<PipelineContext<C>, 'message'>>
  ): Promise<R> {
    if (!command) {
      throw new Error("Command message cannot be null or undefined");
    }
    const commandCls = Object.getPrototypeOf(command).constructor;
    let handler = this.handlers.get(commandCls);
    if (!handler && typeof command.type === 'string') {
      handler = this.handlers.get(command.type);
    }

    if (!handler) {
      throw new Error(
        `No handler registered for command: ${command.type || commandCls.name || 'AnonymousCommand'}`
      );
    }

    // Build context
    const context: PipelineContext<C> = {
      message: command,
      requestId: contextOverride?.requestId || 'req-' + Math.random().toString(36).substring(2, 11),
      correlationId:
        contextOverride?.correlationId ||
        command.id ||
        'corr-' + Math.random().toString(36).substring(2, 11),
      causationId: contextOverride?.causationId,
      tenantId: contextOverride?.tenantId,
      userId: contextOverride?.userId,
      timestamp: command.timestamp || new Date(),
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
        return (handler as any).handle(command, context);
      } else if (typeof (handler as any).execute === 'function') {
        return (handler as any).execute(command);
      } else {
        throw new Error(
          `Handler for ${
            typeof commandCls === 'function' ? commandCls.name : 'command'
          } does not implement handle or execute.`
        );
      }
    };

    return next();
  }
}
