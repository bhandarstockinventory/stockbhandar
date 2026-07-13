import { createRootRoute, Outlet } from '@tanstack/react-router';
import { AppSidebar } from '../components/Shell/Sidebar';
import { Topbar } from '../components/Shell/Topbar';
import { CommandPalette } from '../components/Shell/CommandPalette';
import { ShortcutProvider } from '../contexts/ShortcutManager';
import { WindowManagerProvider } from '../contexts/WindowManager';
import { SidebarProvider, Toaster } from '@app/ui';

export const Route = createRootRoute({
  component: RootComponent,
});

function RootComponent() {
  return (
    <ShortcutProvider>
      <WindowManagerProvider>
        <SidebarProvider className="h-screen w-full overflow-hidden font-sans">
          <AppSidebar />
          
          <div className="flex-1 flex flex-col min-w-0 relative h-full">
            <Topbar />
            
            {/* Main Workspace Canvas */}
            <main className="flex-1 overflow-auto relative bg-background">
              <div className="absolute inset-0">
                <Outlet />
              </div>
            </main>
          </div>
          
          {/* Global Modals & Palettes */}
          <CommandPalette />
          <Toaster position="bottom-right" />
        </SidebarProvider>
      </WindowManagerProvider>
    </ShortcutProvider>
  );
}
