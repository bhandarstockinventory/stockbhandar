import React, { useState } from 'react';
import { useProducts } from '../../hooks/api/useProducts';
import { useSuppliers } from '../../hooks/api/useSuppliers';
import { procurementRepo } from '../../lib/sync';
import { v4 as uuidv4 } from 'uuid';
import { Button, Card, CardContent, Input, Badge, Table, TableBody, TableCell, TableHead, TableHeader, TableRow, Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from '@app/ui';
import { Plus, Check, Truck, CheckCircle2, ChevronRight, X } from 'lucide-react';

export const GRN: React.FC = () => {
  const isOnline = typeof navigator !== 'undefined' ? navigator.onLine : true;
  
  const { data: products = [] } = useProducts();
  const { data: suppliers = [] } = useSuppliers();

  const [items, setItems] = useState<{ id: string; productId: string | number | null; name: string; quantity: number; unitCost: number }[]>([
    { id: uuidv4(), productId: null, name: '', quantity: 1, unitCost: 0 }
  ]);
  const [supplierId, setSupplierId] = useState<string | number | null>(null);
  const [status, setStatus] = useState<'Draft' | 'Completed'>('Draft');
  const [isSupplierSheetOpen, setIsSupplierSheetOpen] = useState(false);

  const addLineItem = () => {
    setItems([...items, { id: uuidv4(), productId: null, name: '', quantity: 1, unitCost: 0 }]);
  };

  const removeLineItem = (id: string) => {
    if (items.length === 1) return;
    setItems(items.filter(item => item.id !== id));
  };

  const updateLineItem = (id: string, field: string, value: any) => {
    setItems(items.map(item => {
      if (item.id === id) {
        const updated = { ...item, [field]: value };
        if (field === 'productId') {
          const product: any = products.find((p: any) => p.id === value || p.id === parseInt(value));
          if (product) updated.name = product.name;
        }
        return updated;
      }
      return item;
    }));
  };

  const handleSubmitGRN = async () => {
    const validItems = items.filter(i => i.productId && i.quantity > 0 && i.unitCost > 0);
    if (validItems.length === 0 || !supplierId) return;

    const payload = {
      supplierId,
      items: validItems.map(i => ({
        productId: i.productId!,
        quantity: i.quantity,
        unitCost: i.unitCost
      })),
      notes: "Received via offline POS"
    };

    await procurementRepo.receiveGoods(payload);
    setStatus('Completed');
  };

  const totalValue = items.reduce((sum, item) => sum + (item.quantity * item.unitCost), 0);
  const selectedSupplier: any = suppliers.find((s: any) => s.id === supplierId);

  return (
    <div className="flex flex-col gap-6 max-w-5xl mx-auto">
      <div className="flex items-start justify-between">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-semibold tracking-tight text-foreground">Goods Receipt</h1>
            <Badge variant={status === 'Draft' ? 'secondary' : 'default'} className="ml-2">
              {status}
            </Badge>
          </div>
          <p className="text-sm text-muted-foreground mt-1">Record inbound inventory from a supplier.</p>
        </div>
        <div className="flex items-center gap-4">
          <Badge variant="outline" className={isOnline ? "text-green-600 border-green-200 bg-green-50" : "text-destructive border-destructive/20 bg-destructive/10"}>
            {isOnline ? 'Online' : 'Offline Mode'}
          </Badge>
          {status === 'Draft' && (
            <Button 
              className="bg-primary hover:bg-primary/90 text-primary-foreground shadow-sm gap-2"
              onClick={handleSubmitGRN}
              disabled={!supplierId || items.every(i => !i.productId)}
            >
              <CheckCircle2 className="h-4 w-4" />
              Complete Receipt
            </Button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-3 gap-6">
        <div className="col-span-1">
          <Card className="border-border shadow-sm h-full bg-card">
            <CardContent className="p-6">
              <h3 className="text-sm font-medium text-muted-foreground uppercase tracking-wider mb-4">Supplier Information</h3>
              
              <Sheet open={isSupplierSheetOpen} onOpenChange={setIsSupplierSheetOpen}>
                <SheetTrigger asChild>
                  <div 
                    className={`flex items-center justify-between p-4 rounded-lg border ${status === 'Completed' ? 'bg-muted border-border' : 'cursor-pointer hover:border-primary/50 hover:bg-primary/5 bg-background border-border transition-colors'}`}
                  >
                    <div className="flex items-center gap-3">
                      <div className="bg-muted p-2 rounded-full">
                        <Truck className="h-5 w-5 text-muted-foreground" />
                      </div>
                      <div>
                        <p className="text-sm font-medium text-foreground">
                          {selectedSupplier ? selectedSupplier.name : 'Select Supplier'}
                        </p>
                        {selectedSupplier && <p className="text-xs text-gray-500 mt-0.5">ID: SUP-{selectedSupplier.id}</p>}
                      </div>
                    </div>
                    {status === 'Draft' && <ChevronRight className="h-5 w-5 text-gray-400" />}
                  </div>
                </SheetTrigger>
                
                {status === 'Draft' && (
                  <SheetContent side="right" className="w-[400px] sm:w-[540px]">
                    <SheetHeader className="mb-6">
                      <SheetTitle>Select Supplier</SheetTitle>
                    </SheetHeader>
                    <div className="flex flex-col gap-2">
                      <Input placeholder="Search suppliers..." className="mb-4" />
                      {suppliers.map((supplier: any) => (
                        <div 
                          key={supplier.id}
                          className="flex items-center justify-between p-4 rounded-lg border border-border cursor-pointer hover:border-primary hover:bg-primary/5 transition-colors bg-card"
                          onClick={() => {
                            setSupplierId(supplier.id);
                            setIsSupplierSheetOpen(false);
                          }}
                        >
                          <div>
                            <p className="font-medium text-foreground">{supplier.name}</p>
                            <p className="text-sm text-muted-foreground">ID: SUP-{supplier.id}</p>
                          </div>
                          {supplierId === supplier.id && <Check className="h-5 w-5 text-primary" />}
                        </div>
                      ))}
                    </div>
                  </SheetContent>
                )}
              </Sheet>

            </CardContent>
          </Card>
        </div>

        <div className="col-span-2">
          <Card className="border-border shadow-sm overflow-hidden bg-card">
            <div className="p-0">
              <Table>
                <TableHeader className="bg-muted/80 hover:bg-muted/80">
                  <TableRow className="hover:bg-transparent border-border">
                    <TableHead className="w-[45%] font-semibold text-muted-foreground">Item</TableHead>
                    <TableHead className="w-[20%] font-semibold text-muted-foreground">Quantity</TableHead>
                    <TableHead className="w-[25%] font-semibold text-muted-foreground">Unit Cost (₹)</TableHead>
                    <TableHead className="w-[10%]"></TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {items.map((item) => (
                    <TableRow key={item.id} className="hover:bg-transparent border-border">
                      <TableCell className="p-2 align-top">
                        <select
                          className="w-full h-9 rounded-md border border-border bg-background px-3 py-1 text-sm shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-primary disabled:opacity-50 disabled:bg-muted text-foreground"
                          value={item.productId || ''}
                          onChange={(e) => updateLineItem(item.id, 'productId', e.target.value)}
                          disabled={status === 'Completed'}
                        >
                          <option value="" disabled>Select Product...</option>
                          {products.map((p: any) => (
                            <option key={p.id} value={p.id}>{p.name} ({p.sku})</option>
                          ))}
                        </select>
                      </TableCell>
                      <TableCell className="p-2 align-top">
                        <Input
                          type="number"
                          min="0"
                          className="h-9 font-mono bg-background text-foreground border-border"
                          value={item.quantity || ''}
                          onChange={(e) => updateLineItem(item.id, 'quantity', parseFloat(e.target.value) || 0)}
                          disabled={status === 'Completed'}
                        />
                      </TableCell>
                      <TableCell className="p-2 align-top">
                        <Input
                          type="number"
                          min="0"
                          step="0.01"
                          className="h-9 font-mono bg-background text-foreground border-border"
                          value={item.unitCost || ''}
                          onChange={(e) => updateLineItem(item.id, 'unitCost', parseFloat(e.target.value) || 0)}
                          disabled={status === 'Completed'}
                        />
                      </TableCell>
                      <TableCell className="p-2 align-top text-center">
                        <Button 
                          variant="ghost" 
                          size="icon" 
                          className="h-9 w-9 text-muted-foreground hover:text-destructive hover:bg-destructive/10"
                          onClick={() => removeLineItem(item.id)}
                          disabled={items.length === 1 || status === 'Completed'}
                        >
                          <X className="h-4 w-4" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
            {status === 'Draft' && (
              <div className="p-4 border-t border-border bg-muted/30">
                <Button variant="outline" size="sm" onClick={addLineItem} className="gap-2 text-primary border-primary/20 hover:bg-primary/10 bg-background hover:text-primary">
                  <Plus className="h-4 w-4" />
                  Add Row
                </Button>
              </div>
            )}
            <div className="p-6 border-t border-border bg-background">
              <div className="flex justify-between items-center text-lg font-semibold text-foreground">
                <span>Total Value</span>
                <span>₹{totalValue.toFixed(2)}</span>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
};
