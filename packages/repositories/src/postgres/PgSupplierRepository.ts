import { DbPool, SupplierRepository, Logger } from '../types';

export class PgSupplierRepository implements SupplierRepository {
  constructor(private pool: DbPool, private logger?: Logger) {}

  async createSupplier(businessId: number, data: any): Promise<any> {
    const { rows } = await this.pool.query(
      `INSERT INTO suppliers (business_id, name, contact_person, phone, email, gstin, address, city, state_code, payment_terms, notes)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11) RETURNING *`,
      [businessId, data.name, data.contactPerson || null, data.phone || null, data.email || null, data.gstin || null,
       data.address || null, data.city || null, data.stateCode || null, data.paymentTerms, data.notes || null]
    );
    return rows[0];
  }

  async getSuppliers(businessId: number): Promise<any[]> {
    const { rows } = await this.pool.query(
      `SELECT * FROM suppliers WHERE business_id = $1 AND is_active = true ORDER BY name ASC`, [businessId]
    );
    return rows;
  }

  async getSupplierById(id: number, businessId: number): Promise<any> {
    const { rows } = await this.pool.query(
      `SELECT * FROM suppliers WHERE id = $1 AND business_id = $2`, [id, businessId]
    );
    return rows[0] || null;
  }

  async updateSupplier(id: number, businessId: number, data: any): Promise<any> {
    const { rows } = await this.pool.query(
      `UPDATE suppliers SET name=$1, contact_person=$2, phone=$3, email=$4, gstin=$5, address=$6, city=$7,
       state_code=$8, payment_terms=$9, notes=$10, updated_at=NOW()
       WHERE id=$11 AND business_id=$12 RETURNING *`,
      [data.name, data.contactPerson, data.phone, data.email, data.gstin, data.address, data.city,
       data.stateCode, data.paymentTerms, data.notes, id, businessId]
    );
    return rows[0] || null;
  }

  private async generatePONumber(businessId: number): Promise<string> {
    const now = new Date();
    const fy = now.getMonth() >= 3 ? now.getFullYear() : now.getFullYear() - 1;
    const prefix = `PO-${fy}-${fy + 1}-`;

    const { rows } = await this.pool.query(
      `SELECT po_number FROM purchase_orders WHERE business_id = $1 AND po_number LIKE $2 ORDER BY id DESC LIMIT 1`,
      [businessId, prefix + '%']
    );

    let seq = 1;
    if (rows.length > 0) {
      const parts = rows[0].po_number.split('-');
      seq = parseInt(parts[parts.length - 1], 10) + 1;
    }
    return `${prefix}${String(seq).padStart(5, '0')}`;
  }

  async createPO(businessId: number, userId: number, data: any): Promise<any> {
    const { supplierId, items, expectedDelivery, notes } = data;
    const client = await (this.pool as any).connect();
    
    try {
      await client.query('BEGIN');

      let subtotal = 0, totalGst = 0;
      const resolvedItems: any[] = [];

      for (const item of items) {
        const lineTotal = item.quantity * item.unitCost;
        const lineGst = lineTotal * (item.gstPercent / 100);
        subtotal += lineTotal;
        totalGst += lineGst;
        resolvedItems.push({ ...item, total: parseFloat((lineTotal + lineGst).toFixed(2)) });
      }

      const grandTotal = parseFloat((subtotal + totalGst).toFixed(2));
      const poNumber = await this.generatePONumber(businessId);

      const { rows } = await client.query(
        `INSERT INTO purchase_orders (business_id, supplier_id, po_number, expected_delivery, subtotal, gst_amount, grand_total, notes, created_by)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9) RETURNING *`,
        [businessId, supplierId, poNumber, expectedDelivery || null, subtotal, totalGst, grandTotal, notes || null, userId]
      );
      const po = rows[0];

      for (const item of resolvedItems) {
        await client.query(
          `INSERT INTO purchase_order_items (po_id, product_id, description, quantity, unit_cost, gst_percent, total)
           VALUES ($1,$2,$3,$4,$5,$6,$7)`,
          [po.id, item.productId || null, item.description || '', item.quantity, item.unitCost, item.gstPercent, item.total]
        );
      }

      await client.query('COMMIT');
      return { ...po, items: resolvedItems };
    } catch (err) {
      await client.query('ROLLBACK');
      throw err;
    } finally {
      client.release();
    }
  }

  async getPOs(businessId: number, status?: string, limit: number = 50, offset: number = 0): Promise<any[]> {
    let query = `SELECT po.*, s.name as supplier_name FROM purchase_orders po
                 JOIN suppliers s ON po.supplier_id = s.id WHERE po.business_id = $1`;
    const params: any[] = [businessId];
    let idx = 2;

    if (status) { query += ` AND po.status = $${idx}`; params.push(status); idx++; }
    query += ` ORDER BY po.created_at DESC LIMIT $${idx} OFFSET $${idx + 1}`;
    params.push(limit, offset);

    const { rows } = await this.pool.query(query, params);
    return rows;
  }

  async getPOById(id: number, businessId: number): Promise<any> {
    const { rows: poRows } = await this.pool.query(
      `SELECT po.*, s.name as supplier_name, s.phone as supplier_phone, s.gstin as supplier_gstin
       FROM purchase_orders po JOIN suppliers s ON po.supplier_id = s.id
       WHERE po.id = $1 AND po.business_id = $2`, [id, businessId]
    );
    if (poRows.length === 0) return null;

    const { rows: items } = await this.pool.query(
      `SELECT poi.*, p.name as product_name FROM purchase_order_items poi
       LEFT JOIN products p ON poi.product_id = p.id WHERE poi.po_id = $1 ORDER BY poi.id`, [id]
    );
    return { ...poRows[0], items };
  }

  async receivePO(id: number, businessId: number): Promise<boolean> {
    const client = await (this.pool as any).connect();

    try {
      await client.query('BEGIN');

      const { rows: poRows } = await client.query(
        `SELECT * FROM purchase_orders WHERE id = $1 AND business_id = $2 AND status != 'RECEIVED'`,
        [id, businessId]
      );
      if (poRows.length === 0) {
        await client.query('ROLLBACK');
        return false;
      }

      const { rows: items } = await client.query(
        `SELECT * FROM purchase_order_items WHERE po_id = $1`, [id]
      );

      for (const item of items) {
        if (item.product_id) {
          await client.query(
            `UPDATE products SET stock = stock + $1, cost_price = $2, updated_at = NOW() WHERE id = $3 AND business_id = $4`,
            [item.quantity, item.unit_cost, item.product_id, businessId]
          );
          await client.query(
            `INSERT INTO inventory_logs (product_id, business_id, change, reason) VALUES ($1,$2,$3,$4)`,
            [item.product_id, businessId, item.quantity, `PO ${poRows[0].po_number} received`]
          );
          await client.query(
            `UPDATE purchase_order_items SET received_qty = $1 WHERE id = $2`, [item.quantity, item.id]
          );
        }
      }

      await client.query(
        `UPDATE purchase_orders SET status = 'RECEIVED', received_at = NOW(), updated_at = NOW() WHERE id = $1`,
        [id]
      );

      await client.query('COMMIT');
      return true;
    } catch (err) {
      await client.query('ROLLBACK');
      throw err;
    } finally {
      client.release();
    }
  }
}
