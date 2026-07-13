import { Command, CommandHandler } from '@app/platform';
import { AuthenticationService, AuthenticationResultDTO } from './AuthenticationService';

export class AuthenticateUserCommand implements Command {
  readonly type = 'AuthenticateUserCommand';
  readonly timestamp = new Date();
  constructor(
    public readonly payload: {
      readonly phone: string;
      readonly password: string;
      readonly tenantId: string;
    },
    public readonly metadata?: any
  ) {}
}

export class AuthenticateUserHandler implements CommandHandler<AuthenticateUserCommand, AuthenticationResultDTO> {
  constructor(private readonly authService: AuthenticationService) {}

  async execute(command: AuthenticateUserCommand): Promise<AuthenticationResultDTO> {
    const { phone, password, tenantId } = command.payload;
    return this.authService.authenticate(phone, password, tenantId);
  }
}
