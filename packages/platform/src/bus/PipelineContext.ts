import { Message, Metadata } from '@app/shared';
import { CancellationToken } from './CancellationToken';

export interface PipelineContext<TMessage extends Message = Message> {
  readonly message: TMessage;
  readonly requestId: string;
  readonly correlationId: string;
  readonly causationId?: string;
  readonly tenantId?: string;
  readonly userId?: string;
  readonly timestamp: Date;
  readonly cancellationToken: CancellationToken;
  readonly metadata: Metadata;
}
