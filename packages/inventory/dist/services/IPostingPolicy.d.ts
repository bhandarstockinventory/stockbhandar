import { StockMovementDocument } from '../domain/StockMovementDocument';
import { PostingDecision } from './IPostingRule';
export interface IPostingPolicy {
    evaluate(document: StockMovementDocument): Promise<PostingDecision>;
}
//# sourceMappingURL=IPostingPolicy.d.ts.map