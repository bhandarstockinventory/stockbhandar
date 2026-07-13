import { TransportEnvelope } from '../Protocol';
export interface ConnectionContext {
    readonly tenantId: string;
    readonly deviceId: string;
    readonly token?: string;
    readonly protocolVersion: string;
    readonly appVersion: string;
    readonly platform: 'WEB' | 'MOBILE' | 'DESKTOP';
    readonly capabilities: Record<string, unknown>;
}
export interface HandshakeRequest {
    readonly deviceId: string;
    readonly tenantId: string;
    readonly appVersion: string;
    readonly protocolVersion: string;
    readonly clientCapabilities: {
        readonly supportsCompression: boolean;
        readonly supportedEncodings: string[];
    };
}
export interface HandshakeResponse {
    readonly sessionId: string;
    readonly serverProtocolVersion: string;
    readonly minimumCompatibleVersion: string;
    readonly negotiatedCapabilities: {
        readonly compression: 'NONE' | 'GZIP';
        readonly maxBatchSize: number;
    };
    readonly authenticated: boolean;
}
export interface ISyncTransport {
    authenticate(context: ConnectionContext): Promise<void>;
    negotiate(request: HandshakeRequest): Promise<HandshakeResponse>;
    push(envelope: TransportEnvelope): Promise<void>;
    pull(sinceSequence: number): Promise<TransportEnvelope>;
    health(): Promise<boolean>;
}
