import { createContext, useContext } from 'react';
import type { ReactNode } from 'react';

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
}

const WorkspaceContext = createContext<WorkspaceState | undefined>(undefined);

export const WorkspaceProvider = ({ children }: { children: ReactNode }) => {
  // In a real app, this would be fetched from TanStack Query via /api/v2/auth/me
  // For the shell mockup, we'll initialize with dummy data
  const state: WorkspaceState = {
    currentBusiness: { id: 1, name: 'StockBhandar', plan: 'PRO' },
    currentLocation: { id: 1, name: 'Main Store', type: 'INTERNAL' },
    currentUser: { id: 1, name: 'Admin', role: 'ADMIN' },
    permissions: ['inventory:view', 'sales:view', 'dashboard:view', 'customers:view'],
  };

  return (
    <WorkspaceContext.Provider value={state}>
      {children}
    </WorkspaceContext.Provider>
  );
};

export const useWorkspace = () => {
  const context = useContext(WorkspaceContext);
  if (context === undefined) {
    throw new Error('useWorkspace must be used within a WorkspaceProvider');
  }
  return context;
};
