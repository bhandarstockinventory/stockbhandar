import { Bell, Search, ChevronDown, Wifi, WifiOff, Cloud, CheckCircle2, AlertCircle, RefreshCw } from "lucide-react"
import { useGlobalSyncState } from "../../hooks/useGlobalSyncState"
import { useState, useEffect } from "react"
import { Breadcrumbs } from "./Breadcrumbs"

export function TopNav() {
  const [isOnline, setIsOnline] = useState(typeof navigator !== 'undefined' ? navigator.onLine : true)
  const syncState = useGlobalSyncState()

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  const getSyncIcon = () => {
    switch (syncState) {
      case 'SUCCESS': return <CheckCircle2 className="h-4 w-4 text-green-500" />;
      case 'SYNCING': return <RefreshCw className="h-4 w-4 text-blue-500 animate-spin" />;
      case 'PENDING': return <Cloud className="h-4 w-4 text-amber-500" />;
      case 'ERROR': return <AlertCircle className="h-4 w-4 text-destructive" />;
      default: return <Cloud className="h-4 w-4 text-muted-foreground" />;
    }
  }

  return (
    <div className="flex h-16 w-full items-center justify-between border-b border-border bg-background px-6">
      <div className="flex items-center gap-4">
        {/* Placeholder for left-side items if needed */}
      </div>

      <div className="flex items-center gap-4">
        {/* Sync Status */}
        <div className="flex items-center gap-2 text-sm font-medium mr-2">
          {getSyncIcon()}
          <span className="hidden sm:inline-block text-muted-foreground">{syncState}</span>
        </div>

        {/* Network Status */}
        <div className="flex items-center gap-2">
          {isOnline ? (
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Wifi className="h-4 w-4 text-green-500" />
              <span className="hidden sm:inline-block">Online</span>
            </div>
          ) : (
            <div className="flex items-center gap-2 text-sm text-destructive">
              <WifiOff className="h-4 w-4" />
              <span className="hidden sm:inline-block font-semibold">Offline Mode</span>
            </div>
          )}
        </div>

        {/* Global Command Hint */}
        <div className="hidden sm:flex items-center gap-2 text-sm text-muted-foreground bg-muted px-3 py-1.5 rounded-md border border-border cursor-text">
          <Search className="h-4 w-4" />
          <span>Search...</span>
          <kbd className="pointer-events-none ml-2 inline-flex h-5 select-none items-center gap-1 rounded border border-border bg-background px-1.5 font-mono text-[10px] font-medium text-muted-foreground opacity-100">
            <span className="text-xs">⌘</span>K
          </kbd>
        </div>

        {/* Notifications */}
        <button className="relative rounded-full p-2 text-muted-foreground hover:bg-accent hover:text-accent-foreground transition-colors">
          <Bell className="h-5 w-5" />
          <span className="absolute top-2 right-2 h-2 w-2 rounded-full bg-destructive"></span>
        </button>

        <div className="h-6 w-px bg-border mx-2" />

        {/* User Profile */}
        <div className="flex items-center gap-2 cursor-pointer hover:opacity-80 transition-opacity">
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary text-primary-foreground font-medium text-sm">
            A
          </div>
          <div className="hidden sm:flex flex-col items-start text-xs">
            <span className="font-semibold text-foreground">Admin</span>
            <span className="text-muted-foreground">Main Store</span>
          </div>
          <ChevronDown className="h-4 w-4 text-muted-foreground" />
        </div>
      </div>
    </div>
  )
}
