import { Command, CommandHandler } from '@app/platform';
import { Sale, SalePayment } from '../domain/Sale';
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

export class CompleteSaleHandler implements CommandHandler<CompleteSaleCommand, void> {
  constructor(
    private repository: ISaleRepository,
    private pipeline: CalculationPipeline
  ) {}

  async execute(command: CompleteSaleCommand): Promise<void> {
    const { saleId, terminalId, userId, items, payments } = command.payload;
    
    // 1. Load or Create Draft Sale
    let sale = await this.repository.findById(saleId);
    if (!sale) {
      sale = Sale.draft(saleId, terminalId, userId);
    }

    // 2. Evaluate items through Pricing and Tax pipeline
    const pipelineResult = this.pipeline.evaluate(items);
    
    // 3. Update Sale Aggregate with calculated totals
    sale.updateFromPipeline(pipelineResult.items, pipelineResult.totals);

    // 4. Add payments
    for (const payment of payments) {
      sale.addPayment(payment);
    }

    // 5. Complete Sale
    sale.complete(); // Throws if not fully paid

    // 6. Save (and flush domain events to EventBus via repository)
    await this.repository.save(sale);
  }
}
