import { ReceiptDTO } from '@app/sales';

export class ReceiptRenderer {
  /**
   * Generates a plain text receipt suitable for an ESC/POS thermal printer.
   */
  static generatePlainText(receipt: ReceiptDTO): string {
    const divider = '-'.repeat(32);
    let text = '';

    // Header
    text += this.centerText(receipt.businessName) + '\n';
    text += divider + '\n';
    
    // Meta
    text += `Date: ${new Date(receipt.saleDate).toLocaleString()}\n`;
    text += `Receipt #: ${receipt.businessTransactionId}\n`;
    if (receipt.terminalId) {
      text += `Terminal: ${receipt.terminalId}\n`;
    }
    if (receipt.customerName) {
      text += `Customer: ${receipt.customerName}\n`;
    }
    text += divider + '\n';

    // Items Header
    text += 'Qty Item            Price  Total\n';
    text += divider + '\n';

    // Items
    for (const item of receipt.items) {
      const name = item.productName.substring(0, 15).padEnd(15, ' ');
      const qty = item.quantity.toString().padEnd(3, ' ');
      const price = item.unitPrice.toFixed(2).padStart(6, ' ');
      const total = item.lineTotal.toFixed(2).padStart(6, ' ');
      
      text += `${qty} ${name} ${price} ${total}\n`;
    }
    text += divider + '\n';

    // Totals
    text += `Subtotal:`.padEnd(24, ' ') + receipt.subtotal.toFixed(2).padStart(8, ' ') + '\n';
    if (receipt.taxTotal > 0) {
      text += `Tax:`.padEnd(24, ' ') + receipt.taxTotal.toFixed(2).padStart(8, ' ') + '\n';
    }
    if (receipt.discountTotal > 0) {
      text += `Discount:`.padEnd(24, ' ') + `-${receipt.discountTotal.toFixed(2)}`.padStart(8, ' ') + '\n';
    }
    text += `TOTAL:`.padEnd(24, ' ') + receipt.grandTotal.toFixed(2).padStart(8, ' ') + '\n';
    text += divider + '\n';

    // Payments
    for (const payment of receipt.payments) {
      text += `${payment.method.toUpperCase()}:`.padEnd(24, ' ') + payment.amount.toFixed(2).padStart(8, ' ') + '\n';
    }
    text += divider + '\n';
    
    // Footer
    text += this.centerText('Thank you for your visit!') + '\n\n\n';

    return text;
  }

  private static centerText(text: string, width: number = 32): string {
    if (text.length >= width) return text.substring(0, width);
    const pad = Math.floor((width - text.length) / 2);
    return ' '.repeat(pad) + text + ' '.repeat(width - text.length - pad);
  }
}
