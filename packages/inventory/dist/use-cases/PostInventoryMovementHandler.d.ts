import { IStockItemRepository } from '../repositories/IStockItemRepository';
import { IInventoryLedgerRepository } from '../repositories/IInventoryLedgerRepository';
import { ICostingPolicy } from '../services/ICostingPolicy';
import { ICostBasisProvider } from '../services/ICostBasisProvider';
import { IPostingPolicy } from '../services/IPostingPolicy';
import { IClock, IUnitOfWork } from '@app/platform';
import { PostInventoryMovementCommand } from '../commands/PostInventoryMovementCommand';
export declare class PostInventoryMovementHandler {
    private readonly stockRepo;
    private readonly ledgerRepo;
    private readonly costingPolicy;
    private readonly costBasisProvider;
    private readonly postingPolicy;
    private readonly clock;
    private readonly uow;
    constructor(stockRepo: IStockItemRepository, ledgerRepo: IInventoryLedgerRepository, costingPolicy: ICostingPolicy, costBasisProvider: ICostBasisProvider, postingPolicy: IPostingPolicy, clock: IClock, uow: IUnitOfWork);
    handle(command: PostInventoryMovementCommand | any): Promise<void>;
}
//# sourceMappingURL=PostInventoryMovementHandler.d.ts.map