import { DbPool, TeamRepository, Logger } from '../types';

export class PgTeamRepository implements TeamRepository {
  constructor(private pool: DbPool, private logger?: Logger) {}

  async logActivity(businessId: number, userId: number, action: string, entityType: string | null, entityId: number | null, details: any, ip: string | null): Promise<void> {
    try {
      await this.pool.query(
        `INSERT INTO audit_logs (business_id, user_id, action, entity_type, entity_id, details, ip_address)
         VALUES ($1,$2,$3,$4,$5,$6,$7)`,
        [businessId, userId, action, entityType, entityId, details ? JSON.stringify(details) : null, ip]
      );
    } catch (e: any) { 
        this.logger?.error('Audit log error:', e.message); 
    }
  }

  async getAuditLogs(businessId: number, limit: number, offset: number, action?: string, userId?: number): Promise<any[]> {
    let query = `SELECT al.*, u.name as user_name FROM audit_logs al LEFT JOIN users u ON al.user_id = u.id WHERE al.business_id = $1`;
    const params: any[] = [businessId];
    let idx = 2;

    if (action) { query += ` AND al.action = $${idx}`; params.push(action); idx++; }
    if (userId) { query += ` AND al.user_id = $${idx}`; params.push(userId); idx++; }

    query += ` ORDER BY al.created_at DESC LIMIT $${idx} OFFSET $${idx + 1}`;
    params.push(limit, offset);

    const { rows } = await this.pool.query(query, params);
    return rows;
  }
}
