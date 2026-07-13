import { createFileRoute, Link } from '@tanstack/react-router'
import { Card, CardHeader, CardTitle, CardContent, Button, Badge } from '@app/ui'
import { TrendingUp, ShoppingCart, PackageOpen, Users, PackagePlus, ArrowRight, Activity, Zap, ServerCrash, Server } from 'lucide-react'
import { useState, useEffect } from 'react'
import { salesSummaryProjection, topProductsProjection, syncStatusProjection } from '../modules/dashboard/DashboardModule'
import { eventBus } from '@app/platform'

export const Route = createFileRoute('/')({
  component: DashboardComponent,
})

function DashboardComponent() {
  const [summary, setSummary] = useState(salesSummaryProjection.getSummary());
  const [topProducts, setTopProducts] = useState(topProductsProjection.getTopProducts(5));
  const [syncStatus, setSyncStatus] = useState(syncStatusProjection.getStatus());

  useEffect(() => {
    const handleUpdate = async () => {
      setSummary({ ...salesSummaryProjection.getSummary() });
      setTopProducts([...topProductsProjection.getTopProducts(5)]);
      setSyncStatus({ ...syncStatusProjection.getStatus() });
    };

    eventBus.subscribe('SaleCompleted', handleUpdate);
    eventBus.subscribe('StockAdjusted', handleUpdate);
    eventBus.subscribe('NetworkStatusChanged', handleUpdate);
    eventBus.subscribe('EventQueued', handleUpdate);
    eventBus.subscribe('SyncCompleted', handleUpdate);
    
    // For manual force refresh just in case
    const interval = setInterval(handleUpdate, 5000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="flex flex-col gap-8 max-w-7xl mx-auto p-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground">Retail OS Dashboard</h1>
          <p className="text-sm text-muted-foreground mt-1">Real-time overview of your store's performance.</p>
        </div>
        <div className="flex items-center gap-3">
          <Button asChild className="bg-primary hover:bg-primary/90 text-primary-foreground shadow-sm gap-2 h-12 px-6 text-lg">
            <Link to="/pos">
              <Zap className="h-5 w-5" />
              Open POS
            </Link>
          </Button>
        </div>
      </div>
      
      {/* Hero Metrics */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        <Card className="border-border shadow-md relative overflow-hidden bg-card transition-transform hover:scale-105">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Gross Sales</CardTitle>
            <TrendingUp className="h-5 w-5 text-emerald-500" />
          </CardHeader>
          <CardContent>
            <div className="text-4xl font-black text-foreground">₹{summary.todaysSales.toFixed(2)}</div>
            <p className="text-sm text-emerald-500 font-medium mt-2">Today</p>
          </CardContent>
          <div className="absolute bottom-0 left-0 w-full h-1 bg-gradient-to-r from-emerald-400 to-emerald-600" />
        </Card>
        
        <Card className="border-border shadow-md bg-card transition-transform hover:scale-105">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Total Orders</CardTitle>
            <ShoppingCart className="h-5 w-5 text-blue-500" />
          </CardHeader>
          <CardContent>
            <div className="text-4xl font-black text-foreground">{summary.todaysOrders}</div>
            <p className="text-sm text-blue-500 font-medium mt-2">Completed Today</p>
          </CardContent>
          <div className="absolute bottom-0 left-0 w-full h-1 bg-gradient-to-r from-blue-400 to-blue-600" />
        </Card>

        <Card className="border-border shadow-md bg-card transition-transform hover:scale-105">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Low Stock Items</CardTitle>
            <PackageOpen className="h-5 w-5 text-orange-500" />
          </CardHeader>
          <CardContent>
            <div className="text-4xl font-black text-foreground">{summary.lowStockCount}</div>
            <p className="text-sm text-orange-500 font-medium mt-2">Need reordering</p>
          </CardContent>
          <div className="absolute bottom-0 left-0 w-full h-1 bg-gradient-to-r from-orange-400 to-orange-600" />
        </Card>
        
        {/* Operational Card */}
        <Card className="border-border shadow-md bg-card transition-transform hover:scale-105">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Replication Status</CardTitle>
            {syncStatus.isOnline ? (
              <Server className="h-5 w-5 text-emerald-500" />
            ) : (
              <ServerCrash className="h-5 w-5 text-destructive" />
            )}
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-black text-foreground mt-1">
              {syncStatus.isOnline ? 'Online' : 'Offline'}
            </div>
            <p className="text-sm text-muted-foreground font-medium mt-2">
              {syncStatus.pendingEvents} pending events
            </p>
          </CardContent>
          <div className={`absolute bottom-0 left-0 w-full h-1 ${syncStatus.isOnline ? 'bg-emerald-500' : 'bg-destructive'}`} />
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mt-4">
        {/* Top Products */}
        <Card className="border-border shadow-md overflow-hidden bg-card">
          <CardHeader>
            <CardTitle>Top Selling Products</CardTitle>
          </CardHeader>
          <CardContent>
            {topProducts.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                <ShoppingCart className="mx-auto h-12 w-12 opacity-20 mb-4" />
                <p>No sales yet today.</p>
              </div>
            ) : (
              <div className="divide-y divide-border">
                {topProducts.map((p, i) => (
                  <div key={i} className="py-3 flex justify-between items-center">
                    <span className="font-medium">{p.name}</span>
                    <Badge variant="secondary">{p.quantity} sold</Badge>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Quick Links */}
        <Card className="border-border shadow-md bg-card">
          <CardHeader>
            <CardTitle>Quick Navigation</CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-2 gap-4">
             <Button asChild variant="outline" className="h-24 flex flex-col items-center justify-center gap-2 hover:border-primary hover:text-primary transition-colors">
                <Link to="/inventory">
                  <PackageOpen className="h-8 w-8" />
                  Inventory
                </Link>
              </Button>
              <Button asChild variant="outline" className="h-24 flex flex-col items-center justify-center gap-2 hover:border-primary hover:text-primary transition-colors">
                <Link to="/crm">
                  <Users className="h-8 w-8" />
                  Customers
                </Link>
              </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
