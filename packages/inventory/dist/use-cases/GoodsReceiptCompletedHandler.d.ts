import { IEventHandler, PipelineContext } from '@app/platform';
import { PostInventoryMovementHandler } from './PostInventoryMovementHandler';
import { IIdGenerator } from '@app/platform';
import { GoodsReceiptCompletedIntegrationEvent } from '@app/integration';
export declare class GoodsReceiptCompletedHandler implements IEventHandler<GoodsReceiptCompletedIntegrationEvent> {
    private readonly postMovementHandler;
    private readonly idGenerator;
    constructor(postMovementHandler: PostInventoryMovementHandler, idGenerator: IIdGenerator);
    handle(event: GoodsReceiptCompletedIntegrationEvent, context: PipelineContext<GoodsReceiptCompletedIntegrationEvent>): Promise<void>;
}
//# sourceMappingURL=GoodsReceiptCompletedHandler.d.ts.map