import { IEventHandler, PipelineContext } from '@app/platform';
import { PostInventoryMovementHandler } from './PostInventoryMovementHandler';
import { PostInventoryMovementCommand } from '../commands/PostInventoryMovementCommand';
import { IIdGenerator } from '@app/platform';
import { GoodsReceiptCompletedIntegrationEvent } from '@app/integration';

export class GoodsReceiptCompletedHandler implements IEventHandler<GoodsReceiptCompletedIntegrationEvent> {
  constructor(
    private readonly postMovementHandler: PostInventoryMovementHandler,
    private readonly idGenerator: IIdGenerator
  ) {}

  public async handle(
    event: GoodsReceiptCompletedIntegrationEvent, 
    context: PipelineContext<GoodsReceiptCompletedIntegrationEvent>
  ): Promise<void> {
    const payload = event.payload;
    const movementId = this.idGenerator.generateUuid();
    await this.postMovementHandler.handle(new PostInventoryMovementCommand({
      documentId: movementId,
      tenantId: payload.tenantId,
      businessId: payload.businessId,
      documentNumber: `MOV-${payload.documentNumber}`,
      originContext: 'PROCUREMENT',
      originDocType: 'GRN',
      originDocId: payload.grnId,
      performedBy: 'system',
      notes: `Automated stock receipt for GRN ${payload.documentNumber}`,
      items: payload.items.map((i: any) => ({
        productId: i.productId,
        quantity: i.quantity,
        unitCost: i.unitCost,
        movementType: 'RECEIPT',
        locationId: i.locationId
      }))
    }));
  }
}
