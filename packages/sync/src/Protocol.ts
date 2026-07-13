import { OutboxMessage } from '@app/platform';

export interface TransportEnvelope {
  readonly id: string; // Envelope/Batch ID
  readonly tenantId: string;
  readonly storeId: string;
  readonly deviceId: string;
  readonly sequence: number; // Device sequence at time of sync
  readonly events: OutboxMessage[];
  readonly compression: 'NONE' | 'GZIP';
  readonly encoding: 'JSON' | 'MSGPACK';
  readonly checksum: string;
  readonly signature?: string;
  readonly protocolVersion: string;
  readonly minimumCompatibleVersion: string;
}

export interface SyncSessionCapabilities {
  readonly supportsCompression: boolean;
  readonly supportedEncodings: string[];
  readonly schemaVersion: string;
}

export interface SyncSessionHandshake {
  readonly deviceId: string;
  readonly requestedCapabilities: SyncSessionCapabilities;
}

export interface SyncSessionResponse {
  readonly sessionId: string;
  readonly acceptedCapabilities: SyncSessionCapabilities;
  readonly serverSequence: number;
}
