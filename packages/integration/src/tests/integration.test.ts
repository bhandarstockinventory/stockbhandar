import { describe, it, expect } from 'vitest';
import * as fs from 'fs';
import * as path from 'path';
import { GoodsReceiptCompletedIntegrationEvent } from '../events/PublicEvents';
import { EventRegistry } from '../registry/EventRegistry';

describe('Integration Event Contract Stability', () => {

  it('should successfully deserialize and validate V1 Golden JSON payload of GoodsReceiptCompletedIntegrationEvent', () => {
    const fixturePath = path.join(__dirname, 'fixtures/GoodsReceiptCompleted/v1.json');
    const rawContent = fs.readFileSync(fixturePath, 'utf8');
    const parsed = JSON.parse(rawContent);

    // Verify metadata presence
    expect(parsed.eventId).toBe('grn-v1-evt-1');
    expect(parsed.eventType).toBe('GoodsReceiptCompletedIntegrationEvent');
    expect(parsed.schemaVersion).toBe(1);
    expect(parsed.eventVersion).toBe(1);

    // Verify payload schema structure matching the contract
    const data = parsed.data;
    expect(data.grnId).toBe('grn-1');
    expect(data.supplierId).toBe('supp-1');
    expect(data.totalValueDecimal).toBe(3000);
    expect(data.items.length).toBe(1);
    expect(data.items[0].productId).toBe('prod-1');
    expect(data.items[0].quantity).toBe(20);
    expect(data.items[0].unitCost).toBe(150);
    expect(data.items[0].locationId).toBe('loc-1');

    // Instantiate class using the golden payload to ensure constructor compatibility
    const eventObj = new GoodsReceiptCompletedIntegrationEvent(
      parsed.eventId,
      data,
      parsed.correlationId,
      parsed.causationId,
      parsed.tenantId,
      data.businessId,
      parsed.occurredAt
    );

    expect(eventObj.eventId).toBe(parsed.eventId);
    expect(eventObj.type).toBe('GoodsReceiptCompletedIntegrationEvent');
    expect(eventObj.data.grnId).toBe('grn-1');
  });

  it('should verify event metadata is registered in EventRegistry', () => {
    const entry = EventRegistry.getEntry('GoodsReceiptCompletedIntegrationEvent');
    expect(entry).not.toBeNull();
    expect(entry?.producer).toBe('procurement');
    expect(entry?.consumers).toContain('inventory');
    expect(entry?.schemaVersion).toBe(1);
    expect(entry?.deprecated).toBe(false);
  });
});
