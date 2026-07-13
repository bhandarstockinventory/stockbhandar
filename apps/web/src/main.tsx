import React from 'react'
import ReactDOM from 'react-dom/client'
import { RouterProvider, createRouter } from '@tanstack/react-router'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'

// Import global styles
import './index.css'

// Import the generated route tree
import { routeTree } from './routeTree.gen'
import { registry } from './framework/ModuleRegistry'
import { InventoryModule } from './modules/inventory/InventoryModule'
import { CrmModule } from './modules/crm/CrmModule'
import { PosModule } from './modules/pos/PosModule'
import { DashboardModule } from './modules/dashboard/DashboardModule'

registry.register(InventoryModule)
registry.register(CrmModule)
registry.register(PosModule)
registry.register(DashboardModule)

// Create a new router instance
const router = createRouter({ routeTree })

// Register the router instance for type safety
declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router
  }
}

// Create a client
const queryClient = new QueryClient()

const rootElement = document.getElementById('root')!
if (!rootElement.innerHTML) {
  registry.initializeAll().then(async () => {
    // Start Sync Engine for Phase 4
    const { syncEngine } = await import('./db/SyncEngine');
    syncEngine.start();

    const root = ReactDOM.createRoot(rootElement)
    root.render(
      <React.StrictMode>
        <QueryClientProvider client={queryClient}>
          <RouterProvider router={router} />
        </QueryClientProvider>
      </React.StrictMode>,
    )
  })
}
