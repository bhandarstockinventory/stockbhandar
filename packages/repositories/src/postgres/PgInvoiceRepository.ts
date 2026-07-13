import { DbPool, InvoiceRepository, Logger } from '../types';

export class PgInvoiceRepository implements InvoiceRepository {
  constructor(private pool: DbPool, private logger?: Logger) {}

  private async generateInvoiceNumber(businessId: number, client: any): Promise<string> {
    const now = new Date();
    const fy = now.getMonth() >= 3 ? now.getFullYear() : now.getFullYear() - 1;
    const prefix = `INV-${fy}-${fy + 1}-`;

    const { rows } = await client.query(
      `SELECT invoice_number FROM invoices 
       WHERE business_id = $1 AND invoice_number LIKE $2 
       ORDER BY id DESC LIMIT 1`,
      [businessId, prefix + '%']
    );

    let seq = 1;
    if (rows.length > 0) {
      const last = rows[0].invoice_number;
      const parts = last.split('-');
      seq = parseInt(parts[parts.length - 1], 10) + 1;
    }

    return `${prefix}${String(seq).padStart(5, '0')}`;
  }

  private calculateGstSplit(taxableAmount: number, gstPercent: number, isInterState: boolean) {
    const totalGst = (taxableAmount * gstPercent) / 100;
    if (isInterState) {
      return { cgst: 0, sgst: 0, igst: parseFloat(totalGst.toFixed(2)) };
    }
    const half = totalGst / 2;
    return {
      cgst: parseFloat(half.toFixed(2)),
      sgst: parseFloat(half.toFixed(2)),
      igst: 0,
    };
  }

  async createInvoice(businessId: number, data: any): Promise<any> {
    const { saleId, customerId, items, discountAmount, notes, dueDate, placeOfSupply } = data;
    const client = await (this.pool as any).connect();

    try {
      await client.query('BEGIN');

      const { rows: bizRows } = await client.query('SELECT state_code, gstin FROM businesses WHERE id = $1', [businessId]);
      const biz = bizRows[0] || {};
      
      let customerStateCode = placeOfSupply || null;
      let supplyType = 'B2C';
      
      if (customerId) {
        const { rows: custRows } = await client.query('SELECT state_code, gstin FROM customers WHERE id = $1', [customerId]);
        const cust = custRows[0] || {};
        customerStateCode = customerStateCode || cust.state_code;
        supplyType = cust.gstin ? 'B2B' : 'B2C';
      }

      const isInterState = biz.state_code && customerStateCode && biz.state_code !== customerStateCode;

      let subtotal = 0, totalCgst = 0, totalSgst = 0, totalIgst = 0;
      const resolvedItems: any[] = [];

      for (const item of items) {
        let hsnCode = item.hsnCode || '';
        let gstPercent = item.gstPercent || 0;

        if (item.productId) {
          const { rows } = await client.query(
            'SELECT hsn_code, gst_percent, name FROM products WHERE id = $1 AND business_id = $2',
            [item.productId, businessId]
          );
          if (rows.length > 0) {
            hsnCode = hsnCode || rows[0].hsn_code || '';
            gstPercent = gstPercent || parseFloat(rows[0].gst_percent) || 0;
          }
        }

        const lineSubtotal = item.quantity * item.unitPrice;
        const discPortion = lineSubtotal * ((item.discountPercent || 0) / 100);
        const taxableAmount = parseFloat((lineSubtotal - discPortion).toFixed(2));
        const gst = this.calculateGstSplit(taxableAmount, gstPercent, isInterState);

        subtotal += taxableAmount;
        totalCgst += gst.cgst;
        totalSgst += gst.sgst;
        totalIgst += gst.igst;

        resolvedItems.push({
          productId: item.productId || null,
          description: item.description || '',
          hsnCode,
          quantity: item.quantity,
          unitPrice: item.unitPrice,
          discountPercent: item.discountPercent || 0,
          taxableAmount,
          gstPercent,
          cgst: gst.cgst,
          sgst: gst.sgst,
          igst: gst.igst,
          total: parseFloat((taxableAmount + gst.cgst + gst.sgst + gst.igst).toFixed(2)),
        });
      }

      const totalGst = parseFloat((totalCgst + totalSgst + totalIgst).toFixed(2));
      const grandTotal = parseFloat((subtotal - (discountAmount || 0) + totalGst).toFixed(2));
      const invoiceNumber = await this.generateInvoiceNumber(businessId, client);

      const { rows: invRows } = await client.query(
        `INSERT INTO invoices (business_id, sale_id, customer_id, invoice_number, due_date, supply_type, place_of_supply,
           subtotal, discount_amount, cgst_amount, sgst_amount, igst_amount, total_gst, grand_total, notes)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15) RETURNING *`,
        [businessId, saleId || null, customerId || null, invoiceNumber, dueDate || null,
         supplyType, customerStateCode || biz.state_code || null,
         subtotal, discountAmount || 0, totalCgst, totalSgst, totalIgst, totalGst, grandTotal, notes || null]
      );
      const invoice = invRows[0];

      for (const item of resolvedItems) {
        await client.query(
          `INSERT INTO invoice_items (invoice_id, product_id, description, hsn_code, quantity, unit_price,
             discount_percent, taxable_amount, gst_percent, cgst_amount, sgst_amount, igst_amount, total)
           VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13)`,
          [invoice.id, item.productId, item.description, item.hsnCode, item.quantity, item.unitPrice,
           item.discountPercent, item.taxableAmount, item.gstPercent, item.cgst, item.sgst, item.igst, item.total]
        );
      }

      await client.query('COMMIT');
      return { ...invoice, items: resolvedItems };
    } catch (err) {
      await client.query('ROLLBACK');
      throw err;
    } finally {
      client.release();
    }
  }

  async getInvoices(businessId: number, status?: string, limit: number = 50, offset: number = 0): Promise<any[]> {
    let query = `SELECT i.*, c.name as customer_name, c.gstin as customer_gstin 
                 FROM invoices i LEFT JOIN customers c ON i.customer_id = c.id
                 WHERE i.business_id = $1`;
    const params: any[] = [businessId];
    let idx = 2;

    if (status) {
      query += ` AND i.status = $${idx}`;
      params.push(status);
      idx++;
    }

    query += ` ORDER BY i.created_at DESC LIMIT $${idx} OFFSET $${idx + 1}`;
    params.push(limit, offset);

    const { rows } = await this.pool.query(query, params);
    return rows;
  }

  async getInvoiceById(id: number, businessId: number): Promise<any> {
    const { rows: invRows } = await this.pool.query(
      `SELECT i.*, c.name as customer_name, c.phone as customer_phone, c.gstin as customer_gstin,
              c.address as customer_address, c.state_code as customer_state_code,
              b.name as business_name, b.gstin as business_gstin, b.state_code as business_state_code,
              b.address as business_address, b.phone as business_phone, b.email as business_email
       FROM invoices i 
       LEFT JOIN customers c ON i.customer_id = c.id
       LEFT JOIN businesses b ON i.business_id = b.id
       WHERE i.id = $1 AND i.business_id = $2`,
      [id, businessId]
    );

    if (invRows.length === 0) return null;

    const { rows: itemRows } = await this.pool.query(
      `SELECT ii.*, p.name as product_name, p.barcode 
       FROM invoice_items ii LEFT JOIN products p ON ii.product_id = p.id
       WHERE ii.invoice_id = $1 ORDER BY ii.id`,
      [id]
    );

    return { ...invRows[0], items: itemRows };
  }

  async generateFromSale(saleId: number, businessId: number): Promise<any> {
    const { rows: saleRows } = await this.pool.query(
      'SELECT * FROM sales WHERE id = $1 AND business_id = $2', [saleId, businessId]
    );
    if (saleRows.length === 0) throw new Error('Sale not found');

    const sale = saleRows[0];
    const { rows: saleItems } = await this.pool.query(
      `SELECT si.*, p.name, p.hsn_code, p.gst_percent 
       FROM sale_items si JOIN products p ON si.product_id = p.id 
       WHERE si.sale_id = $1`, [saleId]
    );

    const data = {
      saleId: sale.id,
      customerId: sale.customer_id,
      items: saleItems.map((si: any) => ({
        productId: si.product_id,
        description: si.name,
        hsnCode: si.hsn_code || '',
        quantity: parseFloat(si.quantity),
        unitPrice: parseFloat(si.unit_price),
        gstPercent: parseFloat(si.gst_percent) || 0,
        discountPercent: 0,
      })),
      discountAmount: parseFloat(sale.discount_amount) || 0,
    };

    return this.createInvoice(businessId, data);
  }
}
