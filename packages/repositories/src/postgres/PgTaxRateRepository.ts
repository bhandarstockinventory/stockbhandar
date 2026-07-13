import { db, eq, and, ilike, tax_rates } from "@app/database";
import type { ITaxRateRepository } from "../types";

export class PgTaxRateRepository implements ITaxRateRepository {
  async create(businessId: any, data: any): Promise<any> {
    const [result] = await db.insert(tax_rates).values({
      id: crypto.randomUUID(),
      tenantId: String(businessId),
      businessId: String(businessId),
      name: data.name,
      rate: String(data.rate),
      type: data.type ?? 'percentage',
      isActive: data.isActive ?? true,
    }).returning();
    return result;
  }

  async update(id: any, businessId: any, data: any): Promise<any> {
    const [result] = await db.update(tax_rates)
      .set({
        name: data.name,
        rate: String(data.rate),
        type: data.type,
        isActive: data.isActive,
        updatedAt: new Date()
      })
      .where(and(eq(tax_rates.id, String(id)), eq(tax_rates.businessId, String(businessId))))
      .returning();
    return result;
  }

  async findById(id: any, businessId: any): Promise<any> {
    const [result] = await db.select()
      .from(tax_rates)
      .where(and(eq(tax_rates.id, String(id)), eq(tax_rates.businessId, String(businessId))));
    return result || null;
  }

  async findAll(businessId: any, search?: string): Promise<any[]> {
    let query = db.select().from(tax_rates).where(eq(tax_rates.businessId, String(businessId)));
    
    if (search) {
      query = db.select().from(tax_rates).where(
        and(eq(tax_rates.businessId, String(businessId)), ilike(tax_rates.name, `%${search}%`))
      );
    }
    
    return await query;
  }

  async archive(id: any, businessId: any): Promise<void> {
    await db.update(tax_rates)
      .set({ isActive: false, updatedAt: new Date() })
      .where(and(eq(tax_rates.id, String(id)), eq(tax_rates.businessId, String(businessId))));
  }
}
