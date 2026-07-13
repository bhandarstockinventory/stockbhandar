import { create } from 'zustand';

interface Business {
  id: number;
  name: string;
  plan: string;
}

interface Location {
  id: number;
  name: string;
  type: string;
}

interface User {
  id: number;
  name: string;
  role: string;
}

interface WorkspaceState {
  currentBusiness: Business | null;
  currentLocation: Location | null;
  currentUser: User | null;
  permissions: string[];
  
  // Actions
  setWorkspace: (business: Business, location: Location, user: User, permissions: string[]) => void;
  clearWorkspace: () => void;
}

export const useWorkspaceStore = create<WorkspaceState>((set) => ({
  // Initialize with dummy data for shell testing
  currentBusiness: { id: 1, name: 'StockBhandar', plan: 'PRO' },
  currentLocation: { id: 1, name: 'Main Store', type: 'INTERNAL' },
  currentUser: { id: 1, name: 'Admin', role: 'ADMIN' },
  permissions: ['inventory:view', 'products:view', 'products:create', 'products:update', 'sales:view', 'dashboard:view', 'customers:view', 'purchasing:view'],

  setWorkspace: (business, location, user, permissions) => 
    set({ currentBusiness: business, currentLocation: location, currentUser: user, permissions }),
    
  clearWorkspace: () => 
    set({ currentBusiness: null, currentLocation: null, currentUser: null, permissions: [] })
}));
