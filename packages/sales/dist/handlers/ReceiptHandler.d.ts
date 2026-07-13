export interface IPrinterAdapter {
    printReceipt(content: string): Promise<void>;
    getStatus(): Promise<'ONLINE' | 'OFFLINE' | 'ERROR'>;
}
export declare class ConsolePrinterAdapter implements IPrinterAdapter {
    getStatus(): Promise<'ONLINE' | 'OFFLINE' | 'ERROR'>;
    printReceipt(content: string): Promise<void>;
}
export declare class ReceiptHandler {
    private printer;
    handle(event: any): Promise<void>;
}
//# sourceMappingURL=ReceiptHandler.d.ts.map