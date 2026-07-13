import { db, eq, and, ilike, brands } from "@app/database";
import type { IBrandRepository } from "../types";

export class PgBrandRepository implements IBrandRepository {
  async create(businessId: any, data: any): Promise<any> {
    const [result] = await db.insert(brands).values({
      id: crypto.randomUUID(),
      tenantId: String(businessId),
      businessId: String(businessId),
      name: data.name,
      description: data.description,
      isActive: data.isActive ?? true,
    }).returning();
    return result;
  }

  async update(id: any, businessId: any, data: any): Promise<any> {
    const [result] = await db.update(brands)
      .set({
        name: data.name,
        description: data.description,
        isActive: data.isActive,
        updatedAt: new Date()
      })
      .where(and(eq(brands.id, String(id)), eq(brands.businessId, String(businessId))))
      .returning();
    return result;
  }

  async findById(id: any, businessId: any): Promise<any> {
    const [result] = await db.select()
      .from(brands)
      .where(and(eq(brands.id, String(id)), eq(brands.businessId, String(businessId))));
    return result || null;
  }

  async findAll(businessId: any, search?: string): Promise<any[]> {
    let query = db.select().from(brands).where(eq(brands.businessId, String(businessId)));
    
    if (search) {
      query = db.select().from(brands).where(
        and(eq(brands.businessId, String(businessId)), ilike(brands.name, `%${search}%`))
      );
    }
    
    return await query;
  }

  async archive(id: any, businessId: any): Promise<void> {
    await db.update(brands)
      .set({ isActive: false, updatedAt: new Date() })
      .where(and(eq(brands.id, String(id)), eq(brands.businessId, String(businessId))));
  }
}
