import { Sale, SalePayment } from '@app/sales';
import { db, sales, sale_items, payments, eq, and } from '@app/database';

export class PgSaleRepository {
  async save(sale: any, tx?: any): Promise<any> {
    throw new Error('save() is deprecated. Backend uses upsertSnapshot() as Event Consumer.');
  }

  async upsertSnapshot(state: any): Promise<void> {
    await db.transaction(async (tx) => {
      const saleId = state.id || state.saleId;
      
      const existing = await tx.select().from(sales).where(eq(sales.id, saleId));
      
      if (existing.length > 0) {
        // Idempotency: skip if already exists, since sales are mostly append-only.
        return;
      }

      await tx.insert(sales).values({
        id: saleId,
        tenantId: String(state.businessId || 1),
        storeId: String(state.storeId || state.businessId || 1),
        userId: String(state.userId || 1),
        customerId: state.customerId ? String(state.customerId) : null,
        registerSessionId: String(state.registerSessionId || 'default'),
        terminalId: state.terminalId || 'web-1',
        businessTransactionId: String(state.businessTransactionId || 'default-txn'),
        idempotencyKey: state.idempotencyKey || saleId,
        subtotal: state.subtotal.toString(),
        taxTotal: state.taxTotal.toString(),
        discountTotal: state.discountTotal.toString(),
        total: state.total.toString(),
        status: state.status || 'completed',
        createdAt: new Date(state.timestamp || Date.now()),
      });

      if (state.items && state.items.length > 0) {
        const itemsData = state.items.map((item: any) => ({
          id: crypto.randomUUID(),
          tenantId: String(state.businessId || 1),
          saleId,
          productId: item.productId,
          quantity: item.quantity.toString(),
          unitPrice: item.unitPrice.toString(),
          lineTotal: item.lineTotal.toString(),
          taxAmount: (item.taxAmount || 0).toString(),
          discountAmount: (item.discountAmount || 0).toString(),
        }));
        await tx.insert(sale_items).values(itemsData);
      }

      if (state.payments && state.payments.length > 0) {
        const paymentsData = state.payments.map((payment: any) => ({
          id: crypto.randomUUID(),
          tenantId: String(state.businessId || 1),
          saleId,
          businessId: String(state.businessId || 1),
          method: payment.method,
          amount: payment.amount.toString(),
          status: payment.status || 'completed',
          provider: payment.provider,
          referenceNumber: payment.referenceNumber,
        }));
        await tx.insert(payments).values(paymentsData);
      }
    });
  }

  async findById(id: string, businessId: any): Promise<any | null> {
    // Return raw data or map to proper Sale instance depending on read model usage
    const saleRow = await db.query.sales.findFirst({
      where: and(eq(sales.id, id), eq(sales.tenantId, String(businessId))),
    });

    if (!saleRow) return null;

    const itemsRows = await db.query.sale_items.findMany({
      where: eq(sale_items.saleId, id),
    });

    const paymentsRows = await db.query.payments.findMany({
      where: eq(payments.saleId, id),
    });

    return {
      ...saleRow,
      items: itemsRows,
      payments: paymentsRows
    };
  }

  async checkIdempotency(idempotencyKey: string): Promise<boolean> {
    const existing = await db.query.sales.findFirst({
      where: eq(sales.idempotencyKey, idempotencyKey),
    });
    return !!existing;
  }
}
