import { StockMovementDocument } from '../domain/StockMovementDocument';
export interface PostingDecision {
    readonly canPost: boolean;
    readonly reason: string | null;
}
export interface IPostingRule {
    evaluate(document: StockMovementDocument): Promise<PostingDecision>;
}
//# sourceMappingURL=IPostingRule.d.ts.map