import { IUserRepository } from '../repositories/IUserRepository';
import { ISessionRepository } from '../repositories/ISessionRepository';
import { IPasswordHasher, IClock, IIdGenerator, IUnitOfWork } from '@app/platform';
import { UserSession } from '../domain/UserSession';
import { InvalidCredentialsException, InactiveUserException } from '../exceptions/Exceptions';

export interface AuthenticationResultDTO {
  readonly sessionId: string;
  readonly userId: string;
  readonly tenantId: string;
  readonly businessId: string;
  readonly role: string;
  readonly expiresAt: number;
}

export class AuthenticationService {
  constructor(
    private readonly userRepo: IUserRepository,
    private readonly sessionRepo: ISessionRepository,
    private readonly hasher: IPasswordHasher,
    private readonly clock: IClock,
    private readonly idGenerator: IIdGenerator,
    private readonly uow: IUnitOfWork
  ) {}

  public async authenticate(phone: string, password: string, tenantId: string): Promise<AuthenticationResultDTO> {
    const user = await this.userRepo.findByPhone(phone, tenantId);
    if (!user) throw new InvalidCredentialsException();
    if (!user.isActive()) throw new InactiveUserException(user.id);

    const valid = await this.hasher.verify(password, user.passwordHash());
    if (!valid) throw new InvalidCredentialsException();

    return this.uow.execute(async (tx) => {
      const sessionId = this.idGenerator.generateUuid();
      const expiresAt = this.clock.currentTime().getTime() + 24 * 60 * 60 * 1000;
      
      const session = UserSession.create(
        sessionId,
        user.id,
        user.tenantId(),
        user.businessId(),
        user.role().value,
        expiresAt,
        this.clock.currentTime().getTime()
      );

      await this.sessionRepo.save(session, undefined, tx);

      return {
        sessionId: session.id,
        userId: session.userId(),
        tenantId: session.tenantId(),
        businessId: session.businessId(),
        role: session.role(),
        expiresAt: session.expiresAt()
      };
    });
  }
}
