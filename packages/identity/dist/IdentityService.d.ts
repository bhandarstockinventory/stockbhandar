export interface UserSession {
    userId: string;
    tenantId: string;
    terminalId: string;
    deviceId: string;
    token: string;
    refreshToken: string;
    expiresAt: number;
}
export interface OfflineCredentials {
    userId: string;
    pinHash: string;
    roles: string[];
}
export interface IIdentityService {
    authenticate(username: string, pinOrPassword: string): Promise<UserSession>;
    authenticateOffline(pin: string): Promise<UserSession>;
    refreshSession(refreshToken: string): Promise<UserSession>;
    logout(): Promise<void>;
    getCurrentSession(): Promise<UserSession | null>;
    getCurrentTenant(): Promise<string | null>;
    getCurrentDevice(): Promise<string | null>;
    getCurrentTerminal(): Promise<string | null>;
    registerDevice(deviceName: string): Promise<{
        deviceId: string;
    }>;
    registerTerminal(terminalName: string, deviceId: string): Promise<{
        terminalId: string;
    }>;
    syncOfflineCredentials(): Promise<void>;
}
