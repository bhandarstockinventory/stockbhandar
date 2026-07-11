import { getDB } from './database';

export const getDashboardStats = async (startDate, endDate) => {
  const db = getDB();
  
  // Total Sales & Orders
  const salesResult = await db.getAllAsync(
    `SELECT COUNT(id) as totalOrders, SUM(total) as totalSales 
     FROM sales 
     WHERE created_at >= ? AND created_at <= ?`,
    [startDate, endDate]
  );
  
  const totalSales = salesResult[0]?.totalSales || 0;
  const totalOrders = salesResult[0]?.totalOrders || 0;

  // Total Profit (Cost of Goods Sold)
  const profitResult = await db.getAllAsync(
    `SELECT SUM((si.price - COALESCE(p.cost_price, 0)) * si.quantity) as totalProfit
     FROM sale_items si
     JOIN sales s ON si.sale_id = s.id
     LEFT JOIN products p ON si.product_id = p.id
     WHERE s.created_at >= ? AND s.created_at <= ?`,
    [startDate, endDate]
  );
  const totalProfit = profitResult[0]?.totalProfit || 0;

  // Low Stock Items
  const lowStockResult = await db.getAllAsync(
    `SELECT COUNT(id) as lowStockCount 
     FROM products 
     WHERE stock <= low_stock_threshold AND track_inventory = 1 AND is_deleted = 0`
  );
  const lowStockCount = lowStockResult[0]?.lowStockCount || 0;

  // Average Order Value (AOV)
  const aov = totalOrders > 0 ? (totalSales / totalOrders) : 0;

  return {
    totalSales,
    totalProfit,
    totalOrders,
    aov,
    lowStockCount
  };
};

export const getTopProducts = async (limit = 5, startDate, endDate) => {
  const db = getDB();
  
  const result = await db.getAllAsync(
    `SELECT 
        p.id, 
        p.name, 
        SUM(si.quantity) as total_sold, 
        SUM(si.price * si.quantity) as total_revenue
     FROM sale_items si
     JOIN sales s ON si.sale_id = s.id
     JOIN products p ON si.product_id = p.id
     WHERE s.created_at >= ? AND s.created_at <= ?
     GROUP BY p.id
     ORDER BY total_revenue DESC
     LIMIT ?`,
    [startDate, endDate, limit]
  );
  
  return result;
};

export const getSalesTrend = async (startDate, endDate) => {
  const db = getDB();
  
  const result = await db.getAllAsync(
    `SELECT 
        substr(created_at, 1, 10) as date,
        SUM(total) as daily_total
     FROM sales
     WHERE created_at >= ? AND created_at <= ?
     GROUP BY date
     ORDER BY date ASC`,
    [startDate, endDate]
  );
  
  return result;
};

export const getCategorySales = async (limit = 5, startDate, endDate) => {
  const db = getDB();
  
  const result = await db.getAllAsync(
    `SELECT 
        COALESCE(p.category, 'General') as category,
        SUM(si.price * si.quantity) as total_revenue
     FROM sale_items si
     JOIN sales s ON si.sale_id = s.id
     JOIN products p ON si.product_id = p.id
     WHERE s.created_at >= ? AND s.created_at <= ?
     GROUP BY category
     ORDER BY total_revenue DESC
     LIMIT ?`,
    [startDate, endDate, limit]
  );
  
  return result;
};

export const getRecentOrders = async (limit = 20) => {
  const db = getDB();
  
  const result = await db.getAllAsync(
    `SELECT 
        s.id,
        s.total,
        s.payment_type,
        s.created_at,
        s.customer_id,
        c.name as customer_name
     FROM sales s
     LEFT JOIN customers c ON s.customer_id = c.id
     ORDER BY s.created_at DESC
     LIMIT ?`,
    [limit]
  );
  
  return result;
};
