import { Command, CommandHandler, IUnitOfWork } from '@app/platform';
import { IUserRepository } from '../repositories/IUserRepository';
import { ISessionRepository } from '../repositories/ISessionRepository';
export declare class DeactivateUserCommand implements Command {
    readonly payload: {
        readonly userId: string;
        readonly tenantId: string;
    };
    readonly metadata?: any | undefined;
    readonly type = "DeactivateUserCommand";
    readonly timestamp: Date;
    constructor(payload: {
        readonly userId: string;
        readonly tenantId: string;
    }, metadata?: any | undefined);
}
export declare class DeactivateUserHandler implements CommandHandler<DeactivateUserCommand, void> {
    private readonly userRepo;
    private readonly sessionRepo;
    private readonly uow;
    constructor(userRepo: IUserRepository, sessionRepo: ISessionRepository, uow: IUnitOfWork);
    execute(command: DeactivateUserCommand): Promise<void>;
}
