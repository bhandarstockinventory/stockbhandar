export interface IAuditLogger {
  audit(action: string, actorId: string, tenantId: string, details?: Record<string, unknown>): Promise<void>;
}
