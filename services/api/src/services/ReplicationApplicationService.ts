import { db, events, eq, and } from '@app/database';
import { PgProductRepository, PgCustomerRepository, PgSaleRepository } from '@app/repositories';

export interface ReplicationPayload {
  deviceId: string;
  storeId: string;
  tenantId: string;
  lastServerSequence: number;
  events: any[];
}

export interface ReplicationResponse {
  accepted: string[];
  rejected: { id: string; reason: string }[];
  conflicts: { id: string; reason: string }[];
  serverSequence: number;
}

export class ReplicationApplicationService {
  private productRepo = new PgProductRepository();
  private customerRepo = new PgCustomerRepository();
  private saleRepo = new PgSaleRepository();

  async processBatch(payload: ReplicationPayload): Promise<ReplicationResponse> {
    const response: ReplicationResponse = {
      accepted: [],
      rejected: [],
      conflicts: [],
      serverSequence: 0
    };

    // Note: To handle partial failures effectively, we process each event in its own transaction
    // or grouped transactions. For MVP, we process them individually so one bad event
    // doesn't fail the whole batch, matching the "partial failure" requirement.
    
    for (const evt of payload.events) {
      try {
        await db.transaction(async (tx) => {
          // 1. Check idempotency in Event Store
          const existing = await tx.select().from(events).where(eq(events.id, evt.id));
          if (existing.length > 0) {
            response.accepted.push(evt.id); // Already processed
            return;
          }

          // 2. Persist event to Event Store
          await tx.insert(events).values({
            id: evt.id,
            aggregateId: evt.aggregateId,
            aggregateType: evt.aggregateType,
            type: evt.type,
            payload: evt.payload,
            metadata: {
              ...evt.metadata,
              deviceId: payload.deviceId,
              storeId: payload.storeId
            },
            version: evt.version || 1,
            timestamp: new Date(evt.timestamp),
          });

          // 3. Project to Read Models (Snapshot Upserts)
          await this.projectEvent(evt);

          response.accepted.push(evt.id);
        });
      } catch (err: any) {
        console.error(`Failed to process event ${evt.id}:`, err);
        response.rejected.push({ id: evt.id, reason: err.message });
      }
    }

    // Determine highest sequence (In MVP we could just use timestamp or dummy sequence)
    // For now we just return a timestamp based sequence.
    response.serverSequence = Date.now();

    return response;
  }

  private async projectEvent(evt: any): Promise<void> {
    const { aggregateType, payload } = evt;

    switch (aggregateType) {
      case 'Product':
        await this.productRepo.upsertSnapshot(payload);
        break;
      case 'Customer':
        await this.customerRepo.upsertSnapshot(payload);
        break;
      case 'Sale':
        await this.saleRepo.upsertSnapshot(payload);
        break;
      default:
        // Ignore unhandled aggregates
        break;
    }
  }
}
