import React, { useState, useEffect, useRef } from 'react';
import { commandBus } from '@app/platform';
import { posCatalogProjection } from '../PosModule';
import { useShortcut } from '../../../contexts/ShortcutManager';
import { 
  Button, 
  Card, 
  CardContent, 
  CardHeader, 
  CardTitle,
  Input,
  ScrollArea,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  Separator
} from '@app/ui';
import { Search, ShoppingCart, Banknote, CreditCard, Smartphone, Tag, Plus, Minus } from 'lucide-react';
import { SaleState, SalePayment, POSProduct } from '@app/sales';

export const POSWorkspace: React.FC = () => {
  const [saleId, setSaleId] = useState<string | null>(null);
  const [saleState, setSaleState] = useState<SaleState | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<POSProduct[]>([]);
  const searchInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const initSale = async () => {
      const id = await commandBus.execute({
        type: 'StartSale',
        payload: { terminalId: 'TERM-01', userId: 'USER-01' }
      });
      setSaleId(id);
    };
    initSale();
  }, []);

  const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
    const q = e.target.value;
    setSearchQuery(q);
    if (q.length > 1) {
      setSearchResults(posCatalogProjection.search(q));
    } else {
      setSearchResults([]);
    }
  };

  const handleBarcodeScan = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && searchQuery) {
      const match = posCatalogProjection.search(searchQuery).find(p => p.barcode === searchQuery || p.name.toLowerCase() === searchQuery.toLowerCase());
      if (match) {
        addItem(match);
      }
      setSearchQuery('');
      setSearchResults([]);
    }
  };

  const addItem = async (product: POSProduct) => {
    if (!saleId) return;
    const newState = await commandBus.execute({
      type: 'AddItemToSale',
      payload: { saleId, productId: product.id, quantity: 1, price: product.price }
    });
    setSaleState(newState);
  };

  const applyDiscount = async (amount: number) => {
    if (!saleId) return;
    const newState = await commandBus.execute({
      type: 'ApplyDiscount',
      payload: { saleId, amount }
    });
    setSaleState(newState);
  };

  const checkout = async (method: string) => {
    if (!saleId || !saleState) return;
    if (saleState.items.length === 0) {
      alert("Cart is empty");
      return;
    }
    const amount = saleState.totals.grandTotal.amount || saleState.totals.grandTotal;
    await commandBus.execute({
      type: 'CompleteSale',
      payload: {
        saleId,
        payments: [{ id: crypto.randomUUID(), method, amount: amount as any, timestamp: Date.now() }]
      }
    });
    setSaleId(null);
    setSaleState(null);
    const newId = await commandBus.execute({ type: 'StartSale', payload: { terminalId: 'TERM-01', userId: 'USER-01' } });
    setSaleId(newId);
  };

  useShortcut('pos-search', {
    key: 'F2',
    description: 'Search Product',
    action: () => searchInputRef.current?.focus()
  });

  useShortcut('pos-checkout-cash', {
    key: 'F4',
    description: 'Checkout (Cash)',
    action: () => checkout('Cash')
  });

  const cartItems = saleState?.items || [];
  const getDecimalValue = (val: any): number => {
    if (!val) return 0;
    if (typeof val === 'number') return val;
    if (typeof val.toDecimal === 'function') return val.toDecimal();
    if (typeof val.amount === 'number') {
      const precision = val.precision ?? 2;
      return val.amount / Math.pow(10, precision);
    }
    return 0;
  };
  const grandTotal = getDecimalValue(saleState?.totals?.grandTotal);
  const subTotal = getDecimalValue(saleState?.totals?.subtotal);
  const discountTotal = getDecimalValue(saleState?.totals?.discountTotal);

  return (
    <div className="flex h-[calc(100vh-4rem)] w-full bg-background overflow-hidden">
      {/* Left Panel: Search & Cart */}
      <div className="flex flex-col w-2/3 h-full border-r bg-muted/20 p-6">
        
        {/* Header */}
        <div className="flex justify-between items-center mb-6">
          <div>
            <h1 className="text-3xl font-bold tracking-tight flex items-center gap-3">
              <ShoppingCart className="h-8 w-8 text-primary" />
              Active Sale
            </h1>
            <p className="text-muted-foreground mt-1 text-sm font-mono">
              {saleId ? `Ticket #${saleId.substring(0,8)}` : 'Initializing...'}
            </p>
          </div>
          <div className="flex gap-2">
            <kbd className="inline-flex items-center gap-1 rounded border bg-muted px-2 py-1 text-xs font-medium text-muted-foreground">
              F2 Search
            </kbd>
            <kbd className="inline-flex items-center gap-1 rounded border bg-muted px-2 py-1 text-xs font-medium text-muted-foreground">
              F4 Cash
            </kbd>
          </div>
        </div>

        {/* Search Input */}
        <div className="relative mb-6">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
          <Input
            ref={searchInputRef}
            type="text"
            className="w-full pl-12 pr-4 py-6 text-lg bg-background border-2 rounded-xl shadow-sm focus-visible:ring-primary focus-visible:ring-offset-2"
            placeholder="Scan barcode or type product name..."
            value={searchQuery}
            onChange={handleSearch}
            onKeyDown={handleBarcodeScan}
            autoFocus
          />
          
          {/* Search Dropdown / Quick Catalog */}
          {searchResults.length > 0 ? (
            <Card className="absolute z-50 w-full mt-2 shadow-xl border-border">
              <ScrollArea className="max-h-[300px]">
                <div className="p-2 space-y-1">
                  {searchResults.map(p => (
                    <Button
                      key={p.id}
                      variant="ghost"
                      className="w-full justify-between h-auto py-3 px-4 hover:bg-accent hover:text-accent-foreground"
                      onClick={() => { addItem(p); setSearchQuery(''); setSearchResults([]); searchInputRef.current?.focus(); }}
                    >
                      <div className="flex flex-col items-start">
                        <span className="font-semibold text-lg">{p.name}</span>
                        {p.barcode && <span className="text-xs text-muted-foreground font-mono">{p.barcode}</span>}
                      </div>
                      <span className="text-lg font-bold text-primary">₹{p.price}</span>
                    </Button>
                  ))}
                </div>
              </ScrollArea>
            </Card>
          ) : (
            searchQuery.length === 0 && posCatalogProjection.getAll().length > 0 && (
              <div className="absolute z-10 w-full mt-2 grid grid-cols-4 gap-3">
                {posCatalogProjection.getAll().slice(0, 8).map(p => (
                  <Button
                    key={p.id}
                    variant="outline"
                    className="h-24 flex flex-col items-start justify-center p-4 bg-background hover:bg-accent hover:border-primary/50 transition-all text-left whitespace-normal shadow-sm"
                    onClick={() => addItem(p)}
                  >
                    <span className="font-semibold mb-1 line-clamp-2 w-full leading-snug">{p.name}</span>
                    <span className="text-primary font-bold mt-auto">₹{p.price}</span>
                  </Button>
                ))}
              </div>
            )
          )}
        </div>

        {/* Cart List */}
        <Card className="flex-1 flex flex-col overflow-hidden shadow-sm border-border bg-background">
          {cartItems.length === 0 ? (
            <div className="flex-1 flex flex-col items-center justify-center text-muted-foreground space-y-4">
              <div className="p-6 rounded-full bg-muted/50">
                <ShoppingCart className="h-12 w-12 opacity-50" />
              </div>
              <p className="text-lg font-medium">Cart is empty</p>
              <p className="text-sm">Scan items or use search to begin</p>
            </div>
          ) : (
            <ScrollArea className="flex-1">
              <Table>
                <TableHeader className="sticky top-0 bg-background z-10 shadow-sm">
                  <TableRow>
                    <TableHead className="w-[50%]">Item</TableHead>
                    <TableHead className="text-center w-[20%]">Quantity</TableHead>
                    <TableHead className="text-right w-[15%]">Price</TableHead>
                    <TableHead className="text-right w-[15%]">Total</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {cartItems.map((item, i) => (
                    <TableRow key={i} className="group">
                      <TableCell className="font-medium text-base py-4">{item.lineItemId}</TableCell>
                      <TableCell>
                        <div className="flex items-center justify-center gap-2">
                          <Button variant="outline" size="icon" className="h-8 w-8 shrink-0 rounded-full opacity-0 group-hover:opacity-100 transition-opacity">
                            <Minus className="h-3 w-3" />
                          </Button>
                          <span className="text-lg font-semibold w-8 text-center">{(item as any).quantity}</span>
                          <Button variant="outline" size="icon" className="h-8 w-8 shrink-0 rounded-full opacity-0 group-hover:opacity-100 transition-opacity">
                            <Plus className="h-3 w-3" />
                          </Button>
                        </div>
                      </TableCell>
                      <TableCell className="text-right text-muted-foreground">₹{(item.unitPrice as any).amount || item.unitPrice}</TableCell>
                      <TableCell className="text-right font-bold text-lg">₹{(item.finalLineTotal as any).amount || item.finalLineTotal}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </ScrollArea>
          )}
        </Card>
      </div>

      {/* Right Panel: Totals & Payment */}
      <div className="w-1/3 flex flex-col bg-background border-l shadow-2xl relative z-10 p-6">
        
        {/* Totals Box */}
        <Card className="bg-card shadow-sm border-border mb-6">
          <CardContent className="p-6 space-y-4">
            <div className="flex justify-between text-muted-foreground text-lg">
              <span>Subtotal</span>
              <span className="font-medium text-foreground">₹{Number(subTotal).toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-muted-foreground text-lg">
              <span className="flex items-center gap-2">
                Discount
                {discountTotal > 0 && <Tag className="h-4 w-4 text-destructive" />}
              </span>
              {discountTotal > 0 ? (
                <span className="text-destructive font-medium">- ₹{Number(discountTotal).toFixed(2)}</span>
              ) : (
                <span className="font-medium">₹0.00</span>
              )}
            </div>
            <div className="flex justify-between text-muted-foreground text-lg">
              <span>Tax (GST)</span>
              <span className="font-medium text-foreground">₹0.00</span>
            </div>
            
            <Separator className="my-4" />
            
            <div className="flex justify-between items-end">
              <span className="text-muted-foreground text-xl font-medium mb-1">Grand Total</span>
              <span className="text-5xl font-black tracking-tight text-primary">
                ₹{Number(grandTotal).toFixed(2)}
              </span>
            </div>
          </CardContent>
        </Card>

        {/* Quick Discounts */}
        <div className="grid grid-cols-2 gap-3 mb-6">
          <Button 
            variant="outline" 
            size="lg"
            className="h-16 text-lg border-dashed"
            onClick={() => applyDiscount(50)}
          >
            - ₹50
          </Button>
          <Button 
            variant="outline" 
            size="lg"
            className="h-16 text-lg border-dashed"
            onClick={() => applyDiscount(100)}
          >
            - ₹100
          </Button>
        </div>

        {/* Action Buttons */}
        <div className="mt-auto space-y-3">
          <Button
            size="lg"
            className="w-full h-20 text-2xl font-bold bg-emerald-600 hover:bg-emerald-700 text-white shadow-lg hover:shadow-emerald-600/20 transition-all flex justify-between px-6"
            onClick={() => checkout('Cash')}
          >
            <div className="flex items-center gap-3">
              <Banknote className="h-8 w-8 opacity-80" />
              Cash
            </div>
            <span className="text-lg font-medium opacity-80">(F4)</span>
          </Button>

          <Button
            size="lg"
            variant="secondary"
            className="w-full h-16 text-xl font-bold flex justify-between px-6"
            onClick={() => checkout('UPI')}
          >
            <div className="flex items-center gap-3">
              <Smartphone className="h-6 w-6 text-blue-500" />
              UPI
            </div>
          </Button>

          <Button
            size="lg"
            variant="outline"
            className="w-full h-16 text-xl font-bold flex justify-between px-6"
            onClick={() => checkout('Card')}
          >
            <div className="flex items-center gap-3">
              <CreditCard className="h-6 w-6 text-slate-500" />
              Card
            </div>
          </Button>
        </div>

      </div>
    </div>
  );
};
