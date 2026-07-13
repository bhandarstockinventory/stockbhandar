export interface OutboundNotification {
  readonly id: string;
  readonly channel: 'EMAIL' | 'SMS' | 'PUSH' | 'WHATSAPP';
  readonly recipient: string;
  readonly subject?: string;
  readonly body: string;
  readonly templateId?: string;
  readonly variables?: Readonly<Record<string, string>>;
  readonly priority: 'LOW' | 'MEDIUM' | 'HIGH';
  readonly tenantId: string;
  readonly metadata?: Readonly<Record<string, unknown>>;
}

export interface INotificationService {
  send(notification: OutboundNotification): Promise<void>;
}
