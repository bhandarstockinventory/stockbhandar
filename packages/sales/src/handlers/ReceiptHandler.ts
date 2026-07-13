export interface IPrinterAdapter {
  printReceipt(content: string): Promise<void>;
  getStatus(): Promise<'ONLINE' | 'OFFLINE' | 'ERROR'>;
}

export class ConsolePrinterAdapter implements IPrinterAdapter {
  async getStatus(): Promise<'ONLINE' | 'OFFLINE' | 'ERROR'> {
    return 'ONLINE';
  }

  async printReceipt(content: string): Promise<void> {
    console.log(`
=========================================
          RECEIPT PRINT JOB
=========================================
${content}
=========================================
`);
  }
}

export class ReceiptHandler {
  private printer: IPrinterAdapter = new ConsolePrinterAdapter();

  async handle(event: any): Promise<void> {
    if (event.type === 'ReceiptRequested' || event.type === 'SaleCompleted') {
      const saleId = event.payload.id || event.aggregateId;
      const total = event.payload.totals?.grandTotal?.amount || event.payload.totals?.grandTotal || 0;
      
      const content = `
Sale ID: ${saleId}
Date: ${new Date().toLocaleString()}
-----------------------------------------
TOTAL: ₹${total}
-----------------------------------------
Thank you for your purchase!
      `;

      await this.printer.printReceipt(content);
    }
  }
}
