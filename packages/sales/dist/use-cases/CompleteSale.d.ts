import { Command, CommandHandler } from '@app/platform';
import { SalePayment } from '../domain/Sale';
import { CalculationPipeline, CartLineItem } from '../pipeline/CalculationPipeline';
import { ISaleRepository } from '../repositories/ISaleRepository';
export interface CompleteSaleCommand extends Command {
    type: 'CompleteSaleCommand';
    payload: {
        saleId: string;
        terminalId: string;
        userId: string;
        items: CartLineItem[];
        payments: SalePayment[];
    };
}
export declare class CompleteSaleHandler implements CommandHandler<CompleteSaleCommand, void> {
    private repository;
    private pipeline;
    constructor(repository: ISaleRepository, pipeline: CalculationPipeline);
    execute(command: CompleteSaleCommand): Promise<void>;
}
//# sourceMappingURL=CompleteSale.d.ts.map