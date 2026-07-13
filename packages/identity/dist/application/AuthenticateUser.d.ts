import { Command, CommandHandler } from '@app/platform';
import { AuthenticationService, AuthenticationResultDTO } from './AuthenticationService';
export declare class AuthenticateUserCommand implements Command {
    readonly payload: {
        readonly phone: string;
        readonly password: string;
        readonly tenantId: string;
    };
    readonly metadata?: any | undefined;
    readonly type = "AuthenticateUserCommand";
    readonly timestamp: Date;
    constructor(payload: {
        readonly phone: string;
        readonly password: string;
        readonly tenantId: string;
    }, metadata?: any | undefined);
}
export declare class AuthenticateUserHandler implements CommandHandler<AuthenticateUserCommand, AuthenticationResultDTO> {
    private readonly authService;
    constructor(authService: AuthenticationService);
    execute(command: AuthenticateUserCommand): Promise<AuthenticationResultDTO>;
}
