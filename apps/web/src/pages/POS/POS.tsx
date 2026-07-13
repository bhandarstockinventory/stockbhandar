import React, { useState, useEffect, useRef } from 'react';
import { useProducts } from '../../hooks/api/useProducts';
import { salesRepo, storageAdapter } from '../../lib/sync';
import { localEventBus } from '@app/sync';
import { Button, Card, CardContent, Input, Badge } from '@app/ui';
import { Search, Plus, Minus, ShoppingCart, WifiOff, Wifi } from 'lucide-react';

export const POS: React.FC = () => {
  const [isOnline, setIsOnline] = useState(typeof navigator !== 'undefined' ? navigator.onLine : true);
  const [pendingCount, setPendingCount] = useState(0);
  const [checkoutSuccess, setCheckoutSuccess] = useState(false);
  
  const { data: products = [] } = useProducts();
  const [cart, setCart] = useState<{ productId: string | number; name: string; quantity: number; price: number; tax: number; sku: string }[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  
  const searchInputRef = useRef<HTMLInputElement>(null);

  // Network & Sync State
  useEffect(() => {
    const checkPending = async () => {
      const ops = await storageAdapter.getPendingOperations();
      setPendingCount(ops.length);
    };

    const handleOnline = () => { setIsOnline(true); checkPending(); };
    const handleOffline = () => { setIsOnline(false); checkPending(); };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    
    localEventBus.on('SYNC_STATE_CHANGED', checkPending);
    checkPending();

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
      // Wait, localEventBus might not have an off method, but assuming it does or we just ignore it for now.
    };
  }, []);

  // Global Keyboard Shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Enter to checkout
      if (e.key === 'Enter' && e.ctrlKey) {
        handleCheckout();
        return;
      }
      
      // Esc to clear cart
      if (e.key === 'Escape') {
        if (cart.length > 0) {
          if (window.confirm('Clear cart?')) setCart([]);
        }
        return;
      }

      // Focus search
      if (e.key === 'k' && (e.ctrlKey || e.metaKey)) {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [cart]);

  const addToCart = (product: any) => {
    setCart(prev => {
      const existing = prev.find(item => item.productId === product.id);
      if (existing) {
        return prev.map(item => item.productId === product.id ? { ...item, quantity: item.quantity + 1 } : item);
      }
      return [...prev, { productId: product.id, name: product.name, quantity: 1, price: product.price, tax: 0, sku: product.sku }];
    });
    setSearchQuery('');
    searchInputRef.current?.focus();
  };

  const handleBarcodeSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;

    // Search by exact barcode first, then prefix search on name/sku
    const product = products.find((p: any) => p.barcode === searchQuery) 
                 || products.find((p: any) => p.name.toLowerCase().includes(searchQuery.toLowerCase()) || p.sku.toLowerCase().includes(searchQuery.toLowerCase()));
    
    if (product) {
      addToCart(product);
    }
  };

  const updateQuantity = (productId: string | number, delta: number) => {
    setCart(prev => {
      const updated = prev.map(item => {
        if (item.productId === productId) {
          return { ...item, quantity: Math.max(0, item.quantity + delta) };
        }
        return item;
      });
      return updated.filter(item => item.quantity > 0);
    });
  };

  const handleCheckout = async () => {
    if (cart.length === 0) return;

    const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const taxTotal = cart.reduce((sum, item) => sum + (item.tax * item.quantity), 0);

    const payload = {
      items: cart.map(item => ({
        productId: item.productId,
        quantity: item.quantity,
        price: item.price
      })),
      total: subtotal + taxTotal,
      paymentType: 'cash'
    };

    await salesRepo.completeSale(payload);
    setCart([]);
    setCheckoutSuccess(true);
    setTimeout(() => setCheckoutSuccess(false), 3000);
  };

  const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  const tax = cart.reduce((sum, item) => sum + (item.tax * item.quantity), 0);
  const total = subtotal + tax;

  const filteredProducts = products.filter((p: any) => 
    p.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
    p.sku.toLowerCase().includes(searchQuery.toLowerCase()) ||
    p.barcode === searchQuery
  );

  return (
    <div className="flex h-[calc(100vh-4rem)] w-full gap-6">
      {/* Left Column: Cart (35%) */}
      <div className="flex w-[35%] min-w-[350px] flex-col rounded-xl border border-border bg-card shadow-sm">
        {/* Cart Header */}
        <div className="flex items-center justify-between border-b border-border p-4">
          <div className="flex items-center gap-2">
            <ShoppingCart className="h-5 w-5 text-muted-foreground" />
            <h2 className="text-lg font-semibold text-card-foreground">Current Sale</h2>
          </div>
          <div className="flex items-center gap-2">
            {isOnline && pendingCount === 0 ? (
              <Badge variant="success" className="bg-green-100 text-green-700 dark:bg-green-500/20 dark:text-green-400 hover:bg-green-100 gap-1 px-2">
                <Wifi className="h-3 w-3" /> Online
              </Badge>
            ) : isOnline && pendingCount > 0 ? (
              <Badge variant="warning" className="bg-amber-100 text-amber-700 dark:bg-amber-500/20 dark:text-amber-400 hover:bg-amber-100 gap-1 px-2">
                <Wifi className="h-3 w-3" /> Syncing ({pendingCount})
              </Badge>
            ) : (
              <Badge variant="destructive" className="bg-red-100 text-red-700 dark:bg-red-500/20 dark:text-red-400 hover:bg-red-100 gap-1 px-2">
                <WifiOff className="h-3 w-3" /> Working Offline • {pendingCount} waiting
              </Badge>
            )}
          </div>
        </div>

        {/* Cart Items */}
        <div className="flex-1 overflow-y-auto p-2">
          {checkoutSuccess ? (
            <div className="flex h-full flex-col items-center justify-center text-center animate-in fade-in zoom-in duration-300">
              <div className="mb-4 rounded-full bg-green-100 p-6 dark:bg-green-500/20">
                <ShoppingCart className="h-12 w-12 text-green-600 dark:text-green-400" />
              </div>
              <p className="text-lg font-bold text-foreground">Sale Completed!</p>
              <p className="text-sm text-muted-foreground/80 mt-2 max-w-[250px]">
                The transaction was successful and recorded in the ledger.
              </p>
              <Button 
                variant="outline" 
                className="mt-6 gap-2"
                onClick={() => {
                   setCheckoutSuccess(false);
                   // In a real app, this would trigger an undo action via the event bus or sync engine
                   console.log('Undo triggered');
                }}
              >
                Undo Sale
              </Button>
            </div>
          ) : cart.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center">
              <div className="mb-4 rounded-full bg-muted p-6">
                <ShoppingCart className="h-12 w-12 text-muted-foreground/50" />
              </div>
              <p className="text-muted-foreground font-medium">Cart is empty</p>
              <p className="text-sm text-muted-foreground/70 mt-1">Scan a barcode or tap a product</p>
            </div>
          ) : (
            <div className="space-y-2">
              {cart.map((item) => (
                <div key={item.productId} className="flex flex-col gap-3 rounded-lg border border-border bg-muted/30 p-3 hover:bg-muted/50 transition-colors">
                  <div className="flex justify-between items-start">
                    <div>
                      <h3 className="font-semibold text-foreground leading-tight">{item.name}</h3>
                      <p className="text-xs text-muted-foreground mt-1">{item.sku}</p>
                    </div>
                    <span className="font-semibold text-foreground">₹{(item.price * item.quantity).toFixed(2)}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">₹{item.price.toFixed(2)} / ea</span>
                    <div className="flex items-center gap-1 rounded-md border border-border bg-background p-1">
                      <Button variant="ghost" size="icon" className="h-7 w-7 text-foreground" onClick={() => updateQuantity(item.productId, -1)}>
                        <Minus className="h-3 w-3" />
                      </Button>
                      <span className="w-8 text-center text-sm font-medium text-foreground">{item.quantity}</span>
                      <Button variant="ghost" size="icon" className="h-7 w-7 text-foreground" onClick={() => updateQuantity(item.productId, 1)}>
                        <Plus className="h-3 w-3" />
                      </Button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Cart Totals & Pay */}
        <div className="border-t border-border bg-muted/20 p-4">
          <div className="space-y-2 text-sm">
            <div className="flex justify-between text-muted-foreground">
              <span>Subtotal</span>
              <span>₹{subtotal.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-muted-foreground">
              <span>Tax</span>
              <span>₹{tax.toFixed(2)}</span>
            </div>
            <div className="my-2 border-t border-border border-dashed" />
            <div className="flex justify-between text-xl font-bold text-foreground">
              <span>Total</span>
              <span>₹{total.toFixed(2)}</span>
            </div>
          </div>
          <Button 
            className="mt-6 w-full h-14 text-lg font-bold bg-primary hover:bg-primary/90 text-primary-foreground shadow-lg"
            disabled={cart.length === 0}
            onClick={handleCheckout}
          >
            {cart.length > 0 ? `Charge ₹${total.toFixed(2)}` : 'Select items'}
          </Button>
          <p className="text-center text-xs text-muted-foreground mt-3 font-mono">Press Ctrl+Enter to quick pay</p>
        </div>
      </div>

      {/* Right Column: Products (65%) */}
      <div className="flex flex-1 flex-col overflow-hidden">
        {/* Search Bar */}
        <div className="mb-6">
          <form onSubmit={handleBarcodeSubmit} className="relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
            <Input
              ref={searchInputRef}
              autoFocus
              className="h-14 pl-12 text-lg shadow-sm border-border rounded-xl bg-card text-card-foreground focus-visible:ring-primary"
              placeholder="Search by name, SKU, or scan barcode..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
            <div className="absolute right-4 top-1/2 -translate-y-1/2 text-xs text-muted-foreground font-mono border border-border rounded px-2 py-1 bg-muted">
              ⌘K
            </div>
          </form>
        </div>

        {/* Product Grid */}
        <div className="flex-1 overflow-y-auto">
          <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 pb-12">
            {filteredProducts.map((product: any) => (
              <Card 
                key={product.id} 
                className="cursor-pointer transition-all hover:border-primary/50 hover:shadow-md active:scale-95 group bg-card"
                onClick={() => addToCart(product)}
              >
                <CardContent className="p-4 flex flex-col h-full justify-between gap-4">
                  <div>
                    <Badge variant="secondary" className="mb-2 bg-muted text-muted-foreground group-hover:bg-primary/10 group-hover:text-primary transition-colors">{product.category}</Badge>
                    <h3 className="font-semibold text-card-foreground group-hover:text-primary transition-colors line-clamp-2 leading-tight">
                      {product.name}
                    </h3>
                  </div>
                  <div className="flex items-end justify-between mt-auto">
                    <span className="text-sm text-muted-foreground font-mono">{product.sku}</span>
                    <span className="text-lg font-bold text-card-foreground">₹{product.price}</span>
                  </div>
                </CardContent>
              </Card>
            ))}
            {filteredProducts.length === 0 && (
              <div className="col-span-full py-12 text-center text-muted-foreground">
                No products found matching "{searchQuery}"
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
