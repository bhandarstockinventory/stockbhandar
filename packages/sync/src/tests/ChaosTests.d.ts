import { ReplicationEngine } from '../ReplicationEngine';
/**
 * Chaos Test Suite: Distributed State Failures
 * These tests simulate real-world offline and replication issues to verify protocol resilience.
 */
export declare class ChaosTests {
    /**
     * Scenario: The client sends a batch of events to the server, but the network drops
     * before the ACK is received. The client retries the same batch.
     * Expected: The Server/ReplicationEngine successfully deduplicates via Envelope ID and Event IDs.
     */
    testDuplicateAckHandling(engine: ReplicationEngine): Promise<void>;
    /**
     * Scenario: The browser crashes or loses power in the middle of a Projection Rebuild.
     * Expected: The ReplayEngine resumes from the last saved Checkpoint instead of sequence 0.
     */
    testPowerLossDuringReplay(replayEngine: any, projection: any): Promise<void>;
    /**
     * Scenario: Due to offline sync queues across multiple devices, Event A (sequence 2)
     * arrives at the Projection *after* Event B (sequence 5).
     * Expected: The Projection safely handles the out-of-order execution, OR the ReplicationEngine
     * delays applying Event B to the projection until sequences 3 and 4 arrive.
     */
    testReorderedBatches(engine: ReplicationEngine): Promise<void>;
    /**
     * Scenario: An inbound event modifies an aggregate that was also modified offline locally.
     * Expected: The ConflictResolver evaluates the policy. If 'Merge', both states survive.
     * If 'Reject', the local state wins and the inbound event is logged as failed.
     */
    testMultiDeviceOfflineConflict(resolver: any): Promise<void>;
}
