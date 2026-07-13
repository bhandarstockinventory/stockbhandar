import { DomainEvent } from '@app/platform';

export interface ReceiptRequestedEvent extends DomainEvent {
  type: 'ReceiptRequested';
  payload: {
    saleId: string;
    receiptType: 'STANDARD' | 'MINIMAL';
    terminalId: string;
  };
}
