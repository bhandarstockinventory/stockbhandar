import { ISyncTransport, ConnectionContext, HandshakeRequest, HandshakeResponse } from '../contracts/ISyncTransport';
import { TransportEnvelope } from '../Protocol';

export class MockSyncTransport implements ISyncTransport {
  public failHandshake: boolean = false;
  public failPush: boolean = false;
  public failPull: boolean = false;
  public pushAttempts: TransportEnvelope[] = [];
  public inboundEnvelopes: TransportEnvelope[] = [];
  public connectionContext: ConnectionContext | null = null;

  async authenticate(context: ConnectionContext): Promise<void> {
    this.connectionContext = context;
  }

  async negotiate(request: HandshakeRequest): Promise<HandshakeResponse> {
    if (this.failHandshake) {
      throw new Error("Handshake negotiation failed (Simulated Network Error)");
    }
    return {
      sessionId: 'sess_mock_123',
      serverProtocolVersion: '1.0.0',
      minimumCompatibleVersion: '1.0.0',
      negotiatedCapabilities: {
        compression: request.clientCapabilities.supportsCompression ? 'GZIP' : 'NONE',
        maxBatchSize: 500
      },
      authenticated: true
    };
  }

  async push(envelope: TransportEnvelope): Promise<void> {
    if (this.failPush) {
      throw new Error("Push replication failed (Simulated Network Error)");
    }
    this.pushAttempts.push(envelope);
  }

  async pull(sinceSequence: number): Promise<TransportEnvelope> {
    if (this.failPull) {
      throw new Error("Pull replication failed (Simulated Network Error)");
    }
    // Return mock envelope containing events sequence
    const mockEnvelope: TransportEnvelope = {
      id: 'env_inbound_123',
      tenantId: 't-1',
      storeId: 's-1',
      deviceId: 'd-server',
      sequence: sinceSequence + 1,
      events: [],
      compression: 'NONE',
      encoding: 'JSON',
      checksum: 'sum-123',
      protocolVersion: '1.0.0',
      minimumCompatibleVersion: '1.0.0'
    };
    return mockEnvelope;
  }

  async health(): Promise<boolean> {
    return true;
  }
}
