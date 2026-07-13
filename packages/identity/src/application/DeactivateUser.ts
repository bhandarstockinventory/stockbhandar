import { Command, CommandHandler, IUnitOfWork } from '@app/platform';
import { IUserRepository } from '../repositories/IUserRepository';
import { ISessionRepository } from '../repositories/ISessionRepository';

export class DeactivateUserCommand implements Command {
  readonly type = 'DeactivateUserCommand';
  readonly timestamp = new Date();
  constructor(
    public readonly payload: {
      readonly userId: string;
      readonly tenantId: string;
    },
    public readonly metadata?: any
  ) {}
}

export class DeactivateUserHandler implements CommandHandler<DeactivateUserCommand, void> {
  constructor(
    private readonly userRepo: IUserRepository,
    private readonly sessionRepo: ISessionRepository,
    private readonly uow: IUnitOfWork
  ) {}

  async execute(command: DeactivateUserCommand): Promise<void> {
    const { userId, tenantId } = command.payload;

    const user = await this.userRepo.findById(userId);
    if (!user || user.tenantId() !== tenantId) {
      throw new Error(`NotFoundException: User ${userId} not found under tenant.`);
    }

    await this.uow.execute(async (tx) => {
      user.deactivate();
      await this.userRepo.save(user, undefined, tx);

      const sessions = await this.sessionRepo.findByUserId(userId);
      for (const session of sessions) {
        session.revoke();
        await this.sessionRepo.save(session, undefined, tx);
      }
    });
  }
}
