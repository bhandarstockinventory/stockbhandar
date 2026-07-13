import { db, units, eq, and, ilike } from "@app/database";

export interface IUnitRepository {
  create(businessId: any, data: any): Promise<any>;
  update(id: any, businessId: any, data: any): Promise<any>;
  findById(id: any, businessId: any): Promise<any>;
  findAll(businessId: any, search?: string): Promise<any[]>;
  archive(id: any, businessId: any): Promise<void>;
}

export class PgUnitRepository implements IUnitRepository {
  async create(businessId: any, data: any): Promise<any> {
    const [result] = await db.insert(units).values({
      id: crypto.randomUUID(),
      tenantId: String(businessId),
      businessId: String(businessId),
      name: data.name,
      abbreviation: data.abbreviation,
      precision: data.precision,
      isActive: data.isActive ?? true,
    }).returning();
    return result;
  }

  async update(id: any, businessId: any, data: any): Promise<any> {
    const [result] = await db.update(units)
      .set({
        name: data.name,
        abbreviation: data.abbreviation,
        precision: data.precision,
        isActive: data.isActive,
        updatedAt: new Date(),
      })
      .where(and(eq(units.id, String(id)), eq(units.businessId, String(businessId))))
      .returning();
    
    if (!result) throw new Error("Unit not found");
    return result;
  }

  async findById(id: any, businessId: any): Promise<any> {
    const [result] = await db.select()
      .from(units)
      .where(and(eq(units.id, String(id)), eq(units.businessId, String(businessId))));
      
    if (!result) throw new Error("Unit not found");
    return result;
  }

  async findAll(businessId: any, search?: string): Promise<any[]> {
    let conditions = [eq(units.businessId, String(businessId))];
    
    if (search) {
      conditions.push(ilike(units.name, `%${search}%`));
    }
    
    return db.select()
      .from(units)
      .where(and(...conditions))
      .orderBy(units.name);
  }

  async archive(id: any, businessId: any): Promise<void> {
    await db.update(units)
      .set({ isActive: false, updatedAt: new Date() })
      .where(and(eq(units.id, String(id)), eq(units.businessId, String(businessId))));
  }
}
