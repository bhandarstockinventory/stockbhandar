import React from 'react';
import { Search, Bell, Wifi, CloudOff } from 'lucide-react';
import { useLocation } from '@tanstack/react-router';
import { 
  Breadcrumb, 
  BreadcrumbItem, 
  BreadcrumbLink, 
  BreadcrumbList, 
  BreadcrumbPage, 
  BreadcrumbSeparator,
  Separator,
  SidebarTrigger
} from '@app/ui';

export function Topbar() {
  const [isOnline, setIsOnline] = React.useState(navigator.onLine);
  const location = useLocation();

  React.useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  const pathSegments = location.pathname.split('/').filter(Boolean);

  return (
    <header className="flex h-16 shrink-0 items-center gap-2 border-b bg-background px-4">
      <div className="flex flex-1 items-center gap-2">
        <SidebarTrigger />
        <Separator orientation="vertical" className="mr-2 h-4" />
        
        <Breadcrumb>
          <BreadcrumbList>
            <BreadcrumbItem className="hidden md:block">
              <BreadcrumbLink href="/">Home</BreadcrumbLink>
            </BreadcrumbItem>
            {pathSegments.length > 0 && <BreadcrumbSeparator className="hidden md:block" />}
            {pathSegments.map((segment, index) => {
              const isLast = index === pathSegments.length - 1;
              const title = segment.charAt(0).toUpperCase() + segment.slice(1);
              return (
                <React.Fragment key={segment}>
                  <BreadcrumbItem>
                    {isLast ? (
                      <BreadcrumbPage>{title}</BreadcrumbPage>
                    ) : (
                      <BreadcrumbLink href={`/${pathSegments.slice(0, index + 1).join('/')}`}>
                        {title}
                      </BreadcrumbLink>
                    )}
                  </BreadcrumbItem>
                  {!isLast && <BreadcrumbSeparator />}
                </React.Fragment>
              );
            })}
          </BreadcrumbList>
        </Breadcrumb>
      </div>

      {/* Right Actions */}
      <div className="flex items-center gap-4">
        {/* Global Search Hint */}
        <button 
          className="hidden md:flex items-center px-3 py-1.5 bg-muted hover:bg-accent border rounded-md text-sm text-muted-foreground transition-colors w-64"
          onClick={() => document.dispatchEvent(new KeyboardEvent('keydown', { key: 'k', metaKey: true }))}
        >
          <Search className="w-4 h-4 mr-2" />
          <span className="flex-1 text-left">Search...</span>
          <kbd className="bg-background border rounded px-1.5 py-0.5 text-[10px] font-mono shadow-sm">⌘K</kbd>
        </button>

        <div className="flex items-center gap-2 text-sm font-medium">
          {isOnline ? (
            <div className="hidden md:flex items-center text-emerald-500">
              <Wifi className="w-4 h-4 mr-1.5" />
            </div>
          ) : (
            <div className="flex items-center text-amber-500">
              <CloudOff className="w-4 h-4 mr-1.5" />
              <span className="hidden md:inline">Offline Sync</span>
            </div>
          )}
        </div>

        <button className="relative p-2 text-muted-foreground hover:text-foreground rounded-full hover:bg-accent transition-colors">
          <Bell className="w-5 h-5" />
          <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-primary rounded-full border border-background" />
        </button>

        <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-blue-600 to-indigo-600 flex items-center justify-center text-white text-xs font-medium shadow-inner ring-2 ring-background">
          AD
        </div>
      </div>
    </header>
  );
}
