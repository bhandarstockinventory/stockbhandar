import { Command, CommandHandler, IPasswordHasher, IClock, IIdGenerator, IUnitOfWork } from '@app/platform';
import { IUserRepository } from '../repositories/IUserRepository';
export declare class RegisterUserCommand implements Command {
    readonly payload: {
        readonly id: string;
        readonly tenantId: string;
        readonly businessId: string;
        readonly name: string;
        readonly phone: string;
        readonly email: string | null;
        readonly password: string;
        readonly role: string;
    };
    readonly metadata?: any | undefined;
    readonly type = "RegisterUserCommand";
    readonly timestamp: Date;
    constructor(payload: {
        readonly id: string;
        readonly tenantId: string;
        readonly businessId: string;
        readonly name: string;
        readonly phone: string;
        readonly email: string | null;
        readonly password: string;
        readonly role: string;
    }, metadata?: any | undefined);
}
export declare class RegisterUserHandler implements CommandHandler<RegisterUserCommand, void> {
    private readonly userRepo;
    private readonly hasher;
    private readonly clock;
    private readonly idGenerator;
    private readonly uow;
    constructor(userRepo: IUserRepository, hasher: IPasswordHasher, clock: IClock, idGenerator: IIdGenerator, uow: IUnitOfWork);
    execute(command: RegisterUserCommand): Promise<void>;
}
