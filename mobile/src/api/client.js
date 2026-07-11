import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform } from 'react-native';

// Use localhost for web, LAN IP for physical mobile devices
const LAN_IP = '192.168.1.7';
const HOST = Platform.OS === 'web' ? 'localhost' : LAN_IP;
const BASE_URL = `http://${HOST}:3000/api`;
export const API_BASE = `http://${HOST}:3000`;


const apiClient = axios.create({
  baseURL: BASE_URL,
  timeout: 15000,
});

// Interceptor to inject JWT token into requests
apiClient.interceptors.request.use(
  async (config) => {
    try {
      const token = await AsyncStorage.getItem('userToken');
      if (token && config.headers) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    } catch (e) {
      console.error('Error reading token for request header:', e);
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// 401 handling — log but do NOT wipe the token.
// The AuthContext handles logout explicitly; auto-wiping here causes
// a destructive race condition when sync fires before auth is ready.
apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (error.response?.status === 401 && !error.config.url.includes('/auth/')) {
      console.warn('API returned 401 for', error.config.url);
    }
    return Promise.reject(error);
  }
);

export const authActions = {
  login: (phone, password) => apiClient.post('/auth/login', { phone, password }),
  register: (data) => apiClient.post('/auth/register', data),
};

export const productActions = {
  getAll: (params = {}) => apiClient.get('/products', { params }),
  getByBarcode: (barcode) => apiClient.get(`/products/barcode/${barcode}`),
  getById: (id) => apiClient.get(`/products/${id}`),
  getCategories: () => apiClient.get('/products/categories'),
  getStats: () => apiClient.get('/products/stats'),
  search: (q) => apiClient.get(`/products/search?q=${q}`),
  create: (data) => apiClient.post('/products', data),
  update: (id, data) => apiClient.put(`/products/${id}`, data),
  bulkDelete: (ids) => apiClient.post('/products/bulk-delete', { ids }),
  bulkUpdateStatus: (ids, status) => apiClient.put('/products/bulk-status', { ids, status }),
  uploadImage: (id, image) => apiClient.post(`/products/${id}/image`, { image }),
};

export const saleActions = {
  create: (data) => apiClient.post('/sales', data),
  getById: (id) => apiClient.get(`/sales/${id}`),
  // data format: { items: [{productId, quantity}], discountAmount, paymentType }
};

export const sessionActions = {
  open: (openingCash) => apiClient.post('/sessions/open', { openingCash }),
  getActive: () => apiClient.get('/sessions/active'),
  getSummary: () => apiClient.get('/sessions/summary'),
  cashInOut: (data) => apiClient.post('/sessions/cash-io', data),
  getCashIOHistory: () => apiClient.get('/sessions/cash-io-history'),
  close: (sessionId, closingCash, closingNote) => apiClient.post('/sessions/close', { sessionId, closingCash, closingNote }),
};

export const customerActions = {
  getAll: () => apiClient.get('/customers'),
  create: (data) => apiClient.post('/customers', data),
  recordPayment: (id, amount) => apiClient.post(`/customers/${id}/payment`, { amount }),
  getOrders: (id) => apiClient.get(`/customers/${id}/orders`),
};

export const inventoryActions = {
  getLocations: () => apiClient.get('/inventory/locations'),
  getMoves: (productId = '') => apiClient.get(productId ? `/inventory/moves?productId=${productId}` : '/inventory/moves'),
  createMove: (data) => apiClient.post('/inventory/move', data),
  // Legacy
  adjustStock: (data) => apiClient.post('/inventory/log', data),
};

export const dashboardActions = {
  get: () => apiClient.get('/dashboard'),
};

export const reportActions = {
  getDailySaleUrl: (sessionId) => `${API_BASE}/api/reports/daily-sale?sessionId=${sessionId}`,
};

export const adminActions = {
  getBusinesses: () => apiClient.get('/admin/businesses'),
  getBusinessDetails: (id) => apiClient.get(`/admin/businesses/${id}`),
  changePlan: (id, planKey) => apiClient.put(`/admin/businesses/${id}/plan`, { planKey }),
  toggleModule: (id, moduleKey, enabled) => apiClient.put(`/admin/businesses/${id}/modules`, { moduleKey, enabled }),
  recordPayment: (id, data) => apiClient.post(`/admin/businesses/${id}/payment`, data),
  resetPassword: (id) => apiClient.post(`/admin/businesses/${id}/reset_password`),
  updateStore: (id, data) => apiClient.put(`/admin/businesses/${id}`, data),
  getStats: () => apiClient.get('/admin/stats'),
};

export const settingsActions = {
  getBusiness: () => apiClient.get('/settings/business'),
  updateBusiness: (data) => apiClient.put('/settings/business', data),
  getSubscription: () => apiClient.get('/settings/subscription'),
};

export const invoiceActions = {
  create: (data) => apiClient.post('/invoices', data),
  getAll: (params = {}) => apiClient.get('/invoices', { params }),
  getById: (id) => apiClient.get(`/invoices/${id}`),
  generateFromSale: (saleId) => apiClient.post(`/invoices/from-sale/${saleId}`),
};

export const supplierActions = {
  create: (data) => apiClient.post('/suppliers', data),
  getAll: () => apiClient.get('/suppliers'),
  getById: (id) => apiClient.get(`/suppliers/${id}`),
  update: (id, data) => apiClient.put(`/suppliers/${id}`, data),
};

export const purchaseOrderActions = {
  create: (data) => apiClient.post('/purchase-orders', data),
  getAll: (params = {}) => apiClient.get('/purchase-orders', { params }),
  getById: (id) => apiClient.get(`/purchase-orders/${id}`),
  receive: (id) => apiClient.post(`/purchase-orders/${id}/receive`),
};

export const analyticsActions = {
  salesTrend: (params = {}) => apiClient.get('/analytics/sales-trend', { params }),
  categoryBreakdown: (params = {}) => apiClient.get('/analytics/category-breakdown', { params }),
  profitAnalysis: (params = {}) => apiClient.get('/analytics/profit-analysis', { params }),
  gstSummary: (params = {}) => apiClient.get('/analytics/gst-summary', { params }),
  supplierPerformance: () => apiClient.get('/analytics/supplier-performance'),
};

export const expenseActions = {
  getCategories: () => apiClient.get('/expenses/categories'),
  createCategory: (data) => apiClient.post('/expenses/categories', data),
  create: (data) => apiClient.post('/expenses', data),
  getAll: (params = {}) => apiClient.get('/expenses', { params }),
  getSummary: (params = {}) => apiClient.get('/expenses/summary', { params }),
  delete: (id) => apiClient.delete(`/expenses/${id}`),
};

export const teamActions = {
  inviteUser: (data) => apiClient.post('/team/users/invite', data),
  getUsers: () => apiClient.get('/team/users'),
  changeRole: (id, role) => apiClient.put(`/team/users/${id}/role`, { role }),
  toggleUser: (id) => apiClient.put(`/team/users/${id}/toggle`),
  getAuditLogs: (params = {}) => apiClient.get('/team/audit-logs', { params }),
};

export const exportActions = {
  salesCSV: (params = {}) => `${API_BASE}/api/export/sales?${new URLSearchParams(params)}`,
  inventoryCSV: () => `${API_BASE}/api/export/inventory`,
  expensesCSV: (params = {}) => `${API_BASE}/api/export/expenses?${new URLSearchParams(params)}`,
  gstCSV: (params = {}) => `${API_BASE}/api/export/gst?${new URLSearchParams(params)}`,
  purchaseOrdersCSV: () => `${API_BASE}/api/export/purchase-orders`,
  barcodeLabels: (data) => apiClient.post('/export/barcode-labels', data),
};

export const invoiceSettingsActions = {
  get: () => apiClient.get('/invoice-settings'),
  update: (data) => apiClient.put('/invoice-settings', data),
};

export const returnActions = {
  create: (data) => apiClient.post('/returns', data),
  getAll: (params = {}) => apiClient.get('/returns', { params }),
  getById: (id) => apiClient.get(`/returns/${id}`),
};

export const posSettingsActions = {
  get: () => apiClient.get('/pos-settings'),
  update: (data) => apiClient.put('/pos-settings', data),
};

export const productSettingsActions = {
  get: () => apiClient.get('/product-settings'),
  update: (data) => apiClient.put('/product-settings', data),
  getCustomUnits: () => apiClient.get('/product-settings/custom-units'),
  createCustomUnit: (data) => apiClient.post('/product-settings/custom-units', data),
  updateCustomUnit: (id, data) => apiClient.put(`/product-settings/custom-units/${id}`, data),
  deleteCustomUnit: (id) => apiClient.delete(`/product-settings/custom-units/${id}`),
};

export default apiClient;
