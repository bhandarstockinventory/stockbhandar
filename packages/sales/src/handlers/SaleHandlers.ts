import { CommandHandler, Money } from '@app/platform';
import { Sale, SalePayment, SaleState } from '../domain/Sale';
import { ISaleRepository } from '../domain/ISaleRepository';

// Commands
export interface StartSaleCommand {
  type: 'StartSale';
  payload: {
    terminalId: string;
    userId: string;
  };
}

export interface AddItemToSaleCommand {
  type: 'AddItemToSale';
  payload: {
    saleId: string;
    productId: string;
    quantity: number;
    price: number;
  };
}

export interface ApplyDiscountCommand {
  type: 'ApplyDiscount';
  payload: {
    saleId: string;
    amount: number; // Flat discount for MVP
  };
}

export interface CompleteSaleCommand {
  type: 'CompleteSale';
  payload: {
    saleId: string;
    payments: SalePayment[];
  };
}

// Handlers
export class StartSaleHandler implements CommandHandler<StartSaleCommand, string> {
  constructor(private repo: ISaleRepository) {}
  
  async execute(command: StartSaleCommand): Promise<string> {
    const id = crypto.randomUUID();
    const sale = Sale.draft(id, command.payload.terminalId, command.payload.userId);
    await this.repo.save(sale);
    return id;
  }
}

export class AddItemToSaleHandler implements CommandHandler<AddItemToSaleCommand, SaleState> {
  constructor(private repo: ISaleRepository) {}
  
  async execute(command: AddItemToSaleCommand): Promise<SaleState> {
    const sale = await this.repo.findById(command.payload.saleId);
    if (!sale) throw new Error("Sale not found");
    
    // For MVP, bypassing full CalculationPipeline for speed and simplicity. 
    // We just calculate line total here.
    const items = [...sale.state.items];
    const existing = items.find(i => i.lineItemId === command.payload.productId); // Using productId as lineItemId for MVP simplicity
    
    if (existing) {
      const e = existing as any;
      e.quantity += command.payload.quantity;
      e.lineTotal = { ...e.lineTotal, amount: e.quantity * e.unitPrice.amount };
      e.finalLineTotal = e.lineTotal;
    } else {
      items.push({
        lineItemId: command.payload.productId,
        quantity: command.payload.quantity,
        unitPrice: { amount: command.payload.price, currency: 'INR', precision: 2 },
        lineTotal: { amount: command.payload.quantity * command.payload.price, currency: 'INR', precision: 2 },
        discountAmount: { amount: 0, currency: 'INR', precision: 2 },
        taxes: [],
        taxTotal: { amount: 0, currency: 'INR', precision: 2 },
        finalLineTotal: { amount: command.payload.quantity * command.payload.price, currency: 'INR', precision: 2 },
      } as any);
    }

    const subtotal = items.reduce((acc, i) => acc + i.finalLineTotal.amount, 0);
    const totals = {
      subtotal: new Money(subtotal, 'INR', 2),
      discountTotal: sale.state.totals.discountTotal,
      taxTotal: new Money(0, 'INR', 2),
      grandTotal: new Money(subtotal - sale.state.totals.discountTotal.amount, 'INR', 2)
    };

    sale.updateFromPipeline(items, totals);
    await this.repo.save(sale);
    return sale.state;
  }
}

export class ApplyDiscountHandler implements CommandHandler<ApplyDiscountCommand, SaleState> {
  constructor(private repo: ISaleRepository) {}
  
  async execute(command: ApplyDiscountCommand): Promise<SaleState> {
    const sale = await this.repo.findById(command.payload.saleId);
    if (!sale) throw new Error("Sale not found");

    const discountAmount = command.payload.amount;
    const subtotal = sale.state.totals.subtotal.amount;
    
    const totals = {
      ...sale.state.totals,
      discountTotal: new Money(discountAmount, 'INR', 2),
      grandTotal: new Money(subtotal - discountAmount, 'INR', 2)
    };

    sale.updateFromPipeline(sale.state.items, totals);
    await this.repo.save(sale);
    return sale.state;
  }
}

export class CompleteSaleHandler implements CommandHandler<CompleteSaleCommand, void> {
  constructor(private repo: ISaleRepository) {}
  
  async execute(command: CompleteSaleCommand): Promise<void> {
    const sale = await this.repo.findById(command.payload.saleId);
    if (!sale) throw new Error("Sale not found");
    
    for (const payment of command.payload.payments) {
      sale.addPayment({
        ...payment,
        amount: { 
          amount: payment.amount, 
          currency: 'INR', 
          precision: 2 
        } as any
      });
    }
    
    sale.complete();
    await this.repo.save(sale);
  }
}
