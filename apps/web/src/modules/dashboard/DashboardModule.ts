import { createRetailModule } from '../../framework/ModuleSDK';
import { LayoutDashboard } from 'lucide-react';
import { SalesSummaryProjection, TopProductsProjection, SyncStatusProjection } from '@app/sales';

export const salesSummaryProjection = new SalesSummaryProjection();
export const topProductsProjection = new TopProductsProjection();
export const syncStatusProjection = new SyncStatusProjection();

export const DashboardModule = createRetailModule({
  id: 'dashboard-module',
  name: 'Dashboard',
  
  routes: [],

  navigation: [
    {
      id: 'nav-dashboard',
      label: 'Dashboard',
      path: '/',
      icon: LayoutDashboard,
      permission: 'dashboard:view'
    }
  ],

  projections: [salesSummaryProjection, topProductsProjection, syncStatusProjection],

  permissions: [
    'dashboard:view'
  ],

  async init() {
    console.log('[DashboardModule] Initialized');
    
    const { eventBus } = await import('@app/platform');
    
    // Listen to simulated sync events to update SyncStatus
    eventBus.subscribe('SaleCompleted', async (evt) => {
       salesSummaryProjection.handle(evt);
       topProductsProjection.handle(evt);
       syncStatusProjection.handle({ type: 'EventQueued' });
    });
  }
});
