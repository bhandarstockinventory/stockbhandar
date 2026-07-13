import { ILogger } from './ILogger';
import { IAuditLogger } from './IAuditLogger';

export class ConsoleLogger implements ILogger {
  public debug(msg: string, metadata?: Record<string, unknown>): void {
    console.debug(`[DEBUG] ${msg}`, metadata ? JSON.stringify(metadata) : '');
  }

  public info(msg: string, metadata?: Record<string, unknown>): void {
    console.info(`[INFO] ${msg}`, metadata ? JSON.stringify(metadata) : '');
  }

  public warn(msg: string, metadata?: Record<string, unknown>): void {
    console.warn(`[WARN] ${msg}`, metadata ? JSON.stringify(metadata) : '');
  }

  public error(msg: string, metadata?: Record<string, unknown>): void {
    console.error(`[ERROR] ${msg}`, metadata ? JSON.stringify(metadata) : '');
  }
}

export class ConsoleAuditLogger implements IAuditLogger {
  public async audit(action: string, actorId: string, tenantId: string, details?: Record<string, unknown>): Promise<void> {
    console.log(
      `[AUDIT] Action: ${action} | Actor: ${actorId} | Tenant: ${tenantId} | Details:`,
      details ? JSON.stringify(details) : '{}'
    );
  }
}
