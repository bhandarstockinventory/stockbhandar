import { IUserRepository } from '../repositories/IUserRepository';
import { ISessionRepository } from '../repositories/ISessionRepository';
import { IPasswordHasher, IClock, IIdGenerator, IUnitOfWork } from '@app/platform';
export interface AuthenticationResultDTO {
    readonly sessionId: string;
    readonly userId: string;
    readonly tenantId: string;
    readonly businessId: string;
    readonly role: string;
    readonly expiresAt: number;
}
export declare class AuthenticationService {
    private readonly userRepo;
    private readonly sessionRepo;
    private readonly hasher;
    private readonly clock;
    private readonly idGenerator;
    private readonly uow;
    constructor(userRepo: IUserRepository, sessionRepo: ISessionRepository, hasher: IPasswordHasher, clock: IClock, idGenerator: IIdGenerator, uow: IUnitOfWork);
    authenticate(phone: string, password: string, tenantId: string): Promise<AuthenticationResultDTO>;
}
