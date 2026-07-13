import { db, eq, and, ilike } from "@app/database"; 
import { categories } from "@app/database";
import type { ICategoryRepository } from "../types";

export class PgCategoryRepository implements ICategoryRepository {
  async create(businessId: any, data: any): Promise<any> {
    const [category] = await db.insert(categories).values({
      id: crypto.randomUUID(),
      tenantId: String(businessId),
      businessId: String(businessId),
      name: data.name,
      description: data.description,
      isActive: data.isActive ?? true,
    }).returning();
    return category;
  }

  async update(id: any, businessId: any, data: any): Promise<any> {
    const [category] = await db.update(categories)
      .set({
        name: data.name,
        description: data.description,
        isActive: data.isActive,
        updatedAt: new Date()
      })
      .where(and(eq(categories.id, String(id)), eq(categories.businessId, String(businessId))))
      .returning();
    return category;
  }

  async findById(id: any, businessId: any): Promise<any> {
    const [category] = await db.select()
      .from(categories)
      .where(and(eq(categories.id, String(id)), eq(categories.businessId, String(businessId))));
    return category || null;
  }

  async findAll(businessId: any, search?: string): Promise<any[]> {
    let query = db.select().from(categories).where(eq(categories.businessId, String(businessId)));
    if (search) {
      query = db.select().from(categories).where(
        and(eq(categories.businessId, String(businessId)), ilike(categories.name, `%${search}%`))
      );
    }
    return await query;
  }

  async archive(id: any, businessId: any): Promise<void> {
    await db.update(categories)
      .set({ isActive: false, updatedAt: new Date() })
      .where(and(eq(categories.id, String(id)), eq(categories.businessId, String(businessId))));
  }
}
