import React, { useState, useEffect } from 'react';
import { useWindowManager } from '../../../contexts/WindowManager';
import { 
  Button,
  Input,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  Badge
} from '@app/ui';
import { MoreHorizontal, Plus, Search, Filter } from 'lucide-react';
import { productProjection } from '../projections';
import type { ProductInventoryState } from '@app/inventory';
import { ProductDrawer } from './ProductDrawer';
import { AdjustStockDialog } from './AdjustStockDialog';

export function ProductsWorkspace() {
  const { openDrawer, openDialog, closeDialog } = useWindowManager();
  const [products, setProducts] = useState<(ProductInventoryState & { id: string })[]>([]);
  const [search, setSearch] = useState('');

  // Simple polling or event subscription to the projection
  useEffect(() => {
    setProducts(productProjection.getAll().map(p => ({ ...p, id: p.productId })));
    
    // Listen for custom events from Cmd+K or shortcuts
    const onOpenDrawer = (e: any) => {
      const productId = e.detail?.productId;
      openDrawer('product-drawer', productId ? 'Edit Product' : 'New Product', <ProductDrawer productId={productId} />);
    };
    
    const onOpenAdjust = (e: any) => {
      const productId = e.detail?.productId;
      if (productId) {
        openDialog('adjust-stock-dialog', 'Adjust Stock', <AdjustStockDialog productId={productId} onClose={() => closeDialog('adjust-stock-dialog')} />);
      }
    };

    document.addEventListener('open-product-drawer', onOpenDrawer);
    document.addEventListener('open-adjust-stock', onOpenAdjust);
    return () => {
      document.removeEventListener('open-product-drawer', onOpenDrawer);
      document.removeEventListener('open-adjust-stock', onOpenAdjust);
    };
  }, [openDrawer, openDialog, closeDialog]);

  const filteredProducts = products.filter(p => 
    p.name.toLowerCase().includes(search.toLowerCase()) || 
    (p.sku && p.sku.toLowerCase().includes(search.toLowerCase()))
  );

  return (
    <div className="h-full flex flex-col p-8 bg-background">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Products & Inventory</h1>
          <p className="text-muted-foreground mt-1 text-sm">Manage your catalog, stock levels, and pricing.</p>
        </div>
        <Button onClick={() => document.dispatchEvent(new CustomEvent('open-product-drawer'))}>
          <Plus className="h-4 w-4 mr-2" />
          Add Product
        </Button>
      </div>

      <div className="flex items-center justify-between mb-6">
        <div className="relative w-72">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input 
            placeholder="Search products..." 
            className="pl-9" 
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <Button variant="outline">
          <Filter className="h-4 w-4 mr-2" />
          Filter
        </Button>
      </div>

      <div className="border rounded-lg bg-card flex-1 overflow-auto">
        <Table>
          <TableHeader className="bg-muted/50 sticky top-0">
            <TableRow>
              <TableHead>Product Name</TableHead>
              <TableHead>SKU</TableHead>
              <TableHead>Available Stock</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredProducts.length === 0 ? (
              <TableRow>
                <TableCell colSpan={5} className="h-24 text-center text-muted-foreground">
                  No products found.
                </TableCell>
              </TableRow>
            ) : (
              filteredProducts.map((p) => (
                <TableRow 
                  key={p.id} 
                  className="cursor-pointer hover:bg-muted/50"
                  onClick={() => document.dispatchEvent(new CustomEvent('open-product-drawer', { detail: { productId: p.productId } }))}
                >
                  <TableCell className="font-medium">{p.name}</TableCell>
                  <TableCell className="text-muted-foreground font-mono text-xs">{p.sku || '-'}</TableCell>
                  <TableCell>{p.availableStock}</TableCell>
                  <TableCell>
                    <Badge variant={p.status === 'IN_STOCK' ? 'default' : p.status === 'LOW_STOCK' ? 'secondary' : 'destructive'} className="uppercase text-[10px]">
                      {p.status.replace('_', ' ')}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild onClick={(e) => e.stopPropagation()}>
                        <Button variant="ghost" className="h-8 w-8 p-0">
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem onClick={(e) => {
                          e.stopPropagation();
                          document.dispatchEvent(new CustomEvent('open-adjust-stock', { detail: { productId: p.productId } }));
                        }}>
                          Adjust Stock
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={(e) => {
                          e.stopPropagation();
                          document.dispatchEvent(new CustomEvent('open-product-drawer', { detail: { productId: p.productId } }));
                        }}>
                          Edit Details
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
