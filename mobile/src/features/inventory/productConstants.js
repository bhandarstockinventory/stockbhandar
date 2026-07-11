/**
 * Product Module Constants
 * Shared constants used across ProductsScreen, AddProductScreen, and ProductSettings.
 */

export const STATUS_OPTIONS = [
  { key: 'active', label: 'Active', icon: 'check-circle', color: 'success' },
  { key: 'draft', label: 'Draft', icon: 'edit', color: 'warning' },
  { key: 'archived', label: 'Archived', icon: 'archive', color: 'textMuted' },
];

export const STATUS_TABS = [
  { key: 'all', label: 'All' },
  { key: 'active', label: 'Active' },
  { key: 'draft', label: 'Draft' },
  { key: 'archived', label: 'Archived' },
];

export const PRODUCT_TYPES = [
  { key: 'goods', label: 'Goods', icon: 'package' },
  { key: 'service', label: 'Service', icon: 'briefcase' },
  { key: 'digital', label: 'Digital', icon: 'smartphone' },
];

export const FORM_TABS = [
  { key: 'general', label: 'General' },
  { key: 'stock', label: 'Stock' },
  { key: 'logistics', label: 'Logistics' },
  { key: 'notes', label: 'Notes' },
];

export const SORT_OPTIONS = [
  { key: 'name', label: 'Name' },
  { key: 'price', label: 'Price' },
  { key: 'stock', label: 'Stock' },
  { key: 'category', label: 'Category' },
  { key: 'updated_at', label: 'Last Updated' },
];

export const GST_SLABS = [
  { key: '0', label: '0% (Exempt)' },
  { key: '5', label: '5%' },
  { key: '12', label: '12%' },
  { key: '18', label: '18%' },
  { key: '28', label: '28%' },
];

export const BARCODE_FORMATS = [
  { key: 'CODE128', label: 'Code 128' },
  { key: 'EAN13', label: 'EAN-13' },
  { key: 'QR', label: 'QR Code' },
];

export const LABEL_SIZES = [
  { key: 'small', label: 'Small' },
  { key: 'medium', label: 'Medium' },
  { key: 'large', label: 'Large' },
];

export const LIST_VIEWS = [
  { key: 'list', label: 'List' },
  { key: 'grid', label: 'Grid' },
];

export const PRODUCTS_PER_PAGE_OPTIONS = [
  { key: '25', label: '25' },
  { key: '50', label: '50' },
  { key: '100', label: '100' },
];

// Common HSN codes for Indian retail
export const COMMON_HSN_CODES = [
  { code: '0201', desc: 'Meat of bovine animals' },
  { code: '0401', desc: 'Milk and cream' },
  { code: '0701', desc: 'Potatoes' },
  { code: '0702', desc: 'Tomatoes' },
  { code: '0703', desc: 'Onions, shallots, garlic' },
  { code: '0713', desc: 'Dried leguminous vegetables (Dal)' },
  { code: '1001', desc: 'Wheat and meslin' },
  { code: '1006', desc: 'Rice' },
  { code: '1101', desc: 'Wheat flour (Atta)' },
  { code: '1507', desc: 'Soya-bean oil' },
  { code: '1515', desc: 'Groundnut oil, Mustard oil' },
  { code: '1701', desc: 'Cane or beet sugar' },
  { code: '1901', desc: 'Preparations of cereals' },
  { code: '1905', desc: 'Bread, pastry, biscuits' },
  { code: '2106', desc: 'Food preparations (Masala, Spices)' },
  { code: '2202', desc: 'Beverages, Soft Drinks' },
  { code: '3304', desc: 'Beauty/makeup preparations' },
  { code: '3401', desc: 'Soap' },
  { code: '3402', desc: 'Detergents' },
  { code: '4818', desc: 'Toilet paper, tissues' },
  { code: '4901', desc: 'Books, brochures' },
  { code: '6109', desc: 'T-shirts' },
  { code: '6204', desc: 'Women\'s garments' },
  { code: '8517', desc: 'Telephones, smartphones' },
  { code: '8528', desc: 'Monitors, televisions' },
  { code: '9403', desc: 'Furniture' },
  { code: '9503', desc: 'Toys' },
];

/**
 * Get the default form values for a new product.
 * @param {object} settings - Product settings (defaults from business config)
 * @returns {object} Default form values
 */
export const getDefaultFormValues = (settings = {}) => ({
  name: '',
  price: '',
  costPrice: '',
  gstPercent: settings.default_gst_percent || '0',
  stock: '',
  barcode: '',
  category: settings.default_category || 'General',
  reference: '',
  productType: 'goods',
  lowStockThreshold: String(settings.default_low_stock_threshold || 10),
  trackInventory: settings.track_inventory_default !== false,
  tags: '',
  description: '',
  weight: '',
  volume: '',
  internalNotes: '',
  status: 'active',
  hsnCode: '',
  unit: settings.default_unit || 'pcs',
  allowFractions: settings.auto_enable_fractions !== false,
  imageUri: null,
});
