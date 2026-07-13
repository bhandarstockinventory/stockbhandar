import { db, eq, and, ilike, price_lists } from "@app/database";
import type { IPriceListRepository } from "../types";

export class PgPriceListRepository implements IPriceListRepository {
  async create(businessId: any, data: any): Promise<any> {
    const [result] = await db.insert(price_lists).values({
      id: crypto.randomUUID(),
      tenantId: String(businessId),
      businessId: String(businessId),
      name: data.name,
      type: data.type ?? 'retail',
      isActive: data.isActive ?? true,
    }).returning();
    return result;
  }

  async update(id: any, businessId: any, data: any): Promise<any> {
    const [result] = await db.update(price_lists)
      .set({
        name: data.name,
        type: data.type,
        isActive: data.isActive,
        updatedAt: new Date()
      })
      .where(and(eq(price_lists.id, String(id)), eq(price_lists.businessId, String(businessId))))
      .returning();
    return result;
  }

  async findById(id: any, businessId: any): Promise<any> {
    const [result] = await db.select()
      .from(price_lists)
      .where(and(eq(price_lists.id, String(id)), eq(price_lists.businessId, String(businessId))));
    return result || null;
  }

  async findAll(businessId: any, search?: string): Promise<any[]> {
    let query = db.select().from(price_lists).where(eq(price_lists.businessId, String(businessId)));
    
    if (search) {
      query = db.select().from(price_lists).where(
        and(eq(price_lists.businessId, String(businessId)), ilike(price_lists.name, `%${search}%`))
      );
    }
    
    return await query;
  }

  async archive(id: any, businessId: any): Promise<void> {
    await db.update(price_lists)
      .set({ isActive: false, updatedAt: new Date() })
      .where(and(eq(price_lists.id, String(id)), eq(price_lists.businessId, String(businessId))));
  }
}
