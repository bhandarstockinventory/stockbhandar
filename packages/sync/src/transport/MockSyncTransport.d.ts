import { ISyncTransport, ConnectionContext, HandshakeRequest, HandshakeResponse } from '../contracts/ISyncTransport';
import { TransportEnvelope } from '../Protocol';
export declare class MockSyncTransport implements ISyncTransport {
    failHandshake: boolean;
    failPush: boolean;
    failPull: boolean;
    pushAttempts: TransportEnvelope[];
    inboundEnvelopes: TransportEnvelope[];
    connectionContext: ConnectionContext | null;
    authenticate(context: ConnectionContext): Promise<void>;
    negotiate(request: HandshakeRequest): Promise<HandshakeResponse>;
    push(envelope: TransportEnvelope): Promise<void>;
    pull(sinceSequence: number): Promise<TransportEnvelope>;
    health(): Promise<boolean>;
}
