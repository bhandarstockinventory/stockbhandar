import { Command, CommandHandler, IPasswordHasher, IClock, IIdGenerator, IUnitOfWork } from '@app/platform';
import { Role } from '@app/shared';
import { IUserRepository } from '../repositories/IUserRepository';
import { PasswordPolicy } from '../policies/PasswordPolicy';
import { PhonePolicy } from '../policies/PhonePolicy';
import { User } from '../domain/User';
import { DuplicatePhoneException } from '../exceptions/Exceptions';

export class RegisterUserCommand implements Command {
  readonly type = 'RegisterUserCommand';
  readonly timestamp = new Date();
  constructor(
    public readonly payload: {
      readonly id: string;
      readonly tenantId: string;
      readonly businessId: string;
      readonly name: string;
      readonly phone: string;
      readonly email: string | null;
      readonly password: string;
      readonly role: string;
    },
    public readonly metadata?: any
  ) {}
}

export class RegisterUserHandler implements CommandHandler<RegisterUserCommand, void> {
  constructor(
    private readonly userRepo: IUserRepository,
    private readonly hasher: IPasswordHasher,
    private readonly clock: IClock,
    private readonly idGenerator: IIdGenerator,
    private readonly uow: IUnitOfWork
  ) {}

  async execute(command: RegisterUserCommand): Promise<void> {
    const { id, tenantId, businessId, name, phone, email, password, role } = command.payload;

    PhonePolicy.validate(phone);
    PasswordPolicy.validate(password);

    const existing = await this.userRepo.findByPhone(phone, tenantId);
    if (existing) {
      throw new DuplicatePhoneException(phone);
    }

    await this.uow.execute(async (tx) => {
      const passwordHash = await this.hasher.hash(password);
      const user = User.register(
        id, 
        tenantId, 
        businessId, 
        name, 
        phone, 
        email, 
        passwordHash, 
        new Role(role),
        this.clock.currentTime().getTime()
      );
      
      await this.userRepo.save(user, undefined, tx);
    });
  }
}
