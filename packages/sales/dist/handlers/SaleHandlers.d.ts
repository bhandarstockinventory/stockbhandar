import { CommandHandler } from '@app/platform';
import { SalePayment, SaleState } from '../domain/Sale';
import { ISaleRepository } from '../domain/ISaleRepository';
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
        amount: number;
    };
}
export interface CompleteSaleCommand {
    type: 'CompleteSale';
    payload: {
        saleId: string;
        payments: SalePayment[];
    };
}
export declare class StartSaleHandler implements CommandHandler<StartSaleCommand, string> {
    private repo;
    constructor(repo: ISaleRepository);
    execute(command: StartSaleCommand): Promise<string>;
}
export declare class AddItemToSaleHandler implements CommandHandler<AddItemToSaleCommand, SaleState> {
    private repo;
    constructor(repo: ISaleRepository);
    execute(command: AddItemToSaleCommand): Promise<SaleState>;
}
export declare class ApplyDiscountHandler implements CommandHandler<ApplyDiscountCommand, SaleState> {
    private repo;
    constructor(repo: ISaleRepository);
    execute(command: ApplyDiscountCommand): Promise<SaleState>;
}
export declare class CompleteSaleHandler implements CommandHandler<CompleteSaleCommand, void> {
    private repo;
    constructor(repo: ISaleRepository);
    execute(command: CompleteSaleCommand): Promise<void>;
}
//# sourceMappingURL=SaleHandlers.d.ts.map