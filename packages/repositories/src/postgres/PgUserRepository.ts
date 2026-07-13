import { PostgresRepository } from './PostgresRepository';
import { User, IUserRepository } from '@app/identity';
import { RepositoryMetadata, IEventStore, IOutbox, Mapper } from '@app/platform';
import { Role } from '@app/shared';

export class UserMapper implements Mapper<User, any> {
  readonly schemaVersion = 1;

  toDomain(raw: any): User {
    return new User(
      raw.id,
      raw.version ?? 1,
      raw.deleted_at !== null && raw.deleted_at !== undefined,
      raw.created_at ? new Date(raw.created_at).getTime() : Date.now(),
      raw.updated_at ? new Date(raw.updated_at).getTime() : Date.now(),
      {
        tenantId: raw.tenant_id,
        businessId: raw.business_id,
        name: raw.name,
        phone: raw.phone,
        email: raw.email || null,
        passwordHash: raw.password_hash,
        role: new Role(raw.role),
        isActive: raw.is_active ?? true
      }
    );
  }

  toPersistence(aggregate: User): any {
    return {
      id: aggregate.id,
      version: aggregate.version,
      tenant_id: aggregate.tenantId(),
      business_id: aggregate.businessId(),
      name: aggregate.name(),
      phone: aggregate.phone(),
      email: aggregate.email(),
      password_hash: aggregate.passwordHash(),
      role: aggregate.role().value,
      is_active: aggregate.isActive()
    };
  }
}

const userMetadata: RepositoryMetadata = {
  tableName: 'users',
  aggregateName: 'User',
  schemaVersion: 1,
  indexes: ['id', 'tenant_id', 'business_id', 'phone', 'is_active', 'role'],
  capabilities: {
    softDelete: true,
    tenantIsolation: true,
    optimisticConcurrency: true,
    auditLog: true
  }
};

export class PgUserRepository extends PostgresRepository<User, any> implements IUserRepository {
  constructor(pool: any, eventStore?: IEventStore, outbox?: IOutbox) {
    super(pool, userMetadata, new UserMapper(), eventStore, outbox);
  }

  async findByPhone(phone: string, tenantId: string): Promise<User | null> {
    const filter = this.metadata.capabilities.softDelete ? 'AND deleted_at IS NULL' : '';
    const { rows } = await this.pool.query(
      `SELECT * FROM ${this.metadata.tableName} WHERE phone = $1 AND tenant_id = $2 ${filter}`,
      [phone, tenantId]
    );
    if (rows.length === 0) return null;
    return this.mapper.toDomain(rows[0]);
  }
}
