import React, { useState } from 'react'
import { createFileRoute } from '@tanstack/react-router'
import { Button, Card, Input, Badge, Table, TableBody, TableCell, TableHead, TableHeader, TableRow, Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription, SheetTrigger } from '@app/ui'
import { Plus, Search, Filter, ArrowUpDown } from 'lucide-react'
import { useProducts, useCreateProduct } from '../../hooks/api/useProducts'

export const Route = createFileRoute('/inventory/products')({
  component: ProductsPage,
})

function ProductsPage() {
  const { data: products = [], isLoading } = useProducts()
  const { mutateAsync: createProduct, isPending } = useCreateProduct()
  const [isSheetOpen, setIsSheetOpen] = useState(false)
  const [formData, setFormData] = useState({ name: '', sku: '', price: '', cost: '' })

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!formData.name || !formData.price) return;
    
    await createProduct({
      name: formData.name,
      sku: formData.sku || `SKU-${Date.now()}`,
      price: parseFloat(formData.price),
      cost: parseFloat(formData.cost) || 0
    })
    setIsSheetOpen(false)
    setFormData({ name: '', sku: '', price: '', cost: '' })
  }

  return (
    <div className="flex flex-col gap-6 max-w-7xl mx-auto">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-foreground">Products</h1>
          <p className="text-sm text-muted-foreground mt-1">Manage your inventory, pricing, and stock levels.</p>
        </div>
        
        <Sheet open={isSheetOpen} onOpenChange={setIsSheetOpen}>
          <SheetTrigger asChild>
            <Button className="bg-primary hover:bg-primary/90 text-primary-foreground shadow-sm gap-2">
              <Plus className="h-4 w-4" />
              Add Product
            </Button>
          </SheetTrigger>
          <SheetContent>
            <SheetHeader>
              <SheetTitle>Add Product</SheetTitle>
              <SheetDescription>
                Quickly add a new product to your inventory.
              </SheetDescription>
            </SheetHeader>
            <form onSubmit={handleCreate} className="mt-6 flex flex-col gap-4">
              <div className="flex flex-col gap-2">
                <label className="text-sm font-medium">Name</label>
                <Input 
                  value={formData.name}
                  onChange={e => setFormData({ ...formData, name: e.target.value })}
                  placeholder="e.g., Apple iPhone 15" 
                  required 
                />
              </div>
              <div className="flex flex-col gap-2">
                <label className="text-sm font-medium">SKU (Optional)</label>
                <Input 
                  value={formData.sku}
                  onChange={e => setFormData({ ...formData, sku: e.target.value })}
                  placeholder="Leave blank to auto-generate" 
                />
              </div>
              <div className="flex flex-col gap-2">
                <label className="text-sm font-medium">Retail Price (₹)</label>
                <Input 
                  type="number"
                  min="0"
                  step="0.01"
                  value={formData.price}
                  onChange={e => setFormData({ ...formData, price: e.target.value })}
                  placeholder="0.00" 
                  required 
                />
              </div>
              <div className="flex flex-col gap-2">
                <label className="text-sm font-medium">Cost Price (₹)</label>
                <Input 
                  type="number"
                  min="0"
                  step="0.01"
                  value={formData.cost}
                  onChange={e => setFormData({ ...formData, cost: e.target.value })}
                  placeholder="0.00" 
                />
              </div>
              <div className="mt-6 flex gap-3 justify-end">
                <Button type="button" variant="outline" onClick={() => setIsSheetOpen(false)}>Cancel</Button>
                <Button type="submit" disabled={isPending}>{isPending ? 'Saving...' : 'Save Product'}</Button>
              </div>
            </form>
          </SheetContent>
        </Sheet>
      </div>

      <Card className="border-border shadow-sm overflow-hidden bg-card">
        <div className="flex items-center justify-between border-b border-border p-4 bg-background">
          <div className="flex items-center gap-2 flex-1 max-w-sm relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input 
              placeholder="Search products..." 
              className="pl-9 bg-muted/50 border-border focus-visible:ring-primary text-foreground" 
            />
          </div>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" className="h-9 gap-2 text-muted-foreground hover:text-foreground">
              <Filter className="h-4 w-4" />
              Filter
            </Button>
            <Button variant="outline" size="sm" className="h-9 gap-2 text-muted-foreground hover:text-foreground">
              <ArrowUpDown className="h-4 w-4" />
              Sort
            </Button>
          </div>
        </div>

        <Table>
          <TableHeader className="bg-muted/80 hover:bg-muted/80">
            <TableRow className="hover:bg-transparent border-border">
              <TableHead className="font-semibold text-muted-foreground">Name</TableHead>
              <TableHead className="font-semibold text-muted-foreground">SKU</TableHead>
              <TableHead className="font-semibold text-muted-foreground text-right">Price</TableHead>
              <TableHead className="font-semibold text-muted-foreground text-right">Stock Level</TableHead>
              <TableHead className="font-semibold text-muted-foreground">Sync</TableHead>
              <TableHead className="font-semibold text-muted-foreground"></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableRow>
                <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">Loading products...</TableCell>
              </TableRow>
            ) : products.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} className="h-96 text-center">
                  <div className="flex flex-col items-center justify-center max-w-sm mx-auto space-y-4">
                    <div className="bg-primary/10 p-4 rounded-full">
                      <Plus className="h-8 w-8 text-primary" />
                    </div>
                    <div className="space-y-2">
                      <h3 className="text-xl font-semibold tracking-tight text-foreground">You haven't added any products yet</h3>
                      <p className="text-sm text-muted-foreground leading-relaxed">
                        Products are the foundation of your inventory. Create your first product to begin selling, tracking stock, and managing your catalog.
                      </p>
                    </div>
                    <Button 
                      className="mt-4 bg-primary hover:bg-primary/90 text-primary-foreground shadow-sm gap-2"
                      onClick={() => setIsSheetOpen(true)}
                    >
                      <Plus className="h-4 w-4" />
                      Add your first product
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ) : (
              products.map((product: any) => (
                <TableRow key={product.id} className="cursor-pointer hover:bg-muted/50 group border-border">
                  <TableCell className="font-medium text-foreground">{product.name}</TableCell>
                  <TableCell className="text-muted-foreground font-mono text-xs">{product.sku}</TableCell>
                  <TableCell className="text-right text-foreground font-medium">₹{Number(product.price).toFixed(2)}</TableCell>
                  <TableCell className="text-right">
                    <div className="flex items-center justify-end gap-2">
                      <span className="font-medium text-foreground">{product.stock || 0}</span>
                      <Badge variant={
                        product.stock > 10 ? 'success' : 
                        product.stock > 0 ? 'warning' : 'destructive'
                      } className="ml-2 w-24 justify-center">
                        {product.stock > 10 ? 'In Stock' : product.stock > 0 ? 'Low Stock' : 'Out of Stock'}
                      </Badge>
                    </div>
                  </TableCell>
                  <TableCell>
                    {product._syncStatus === 'PENDING' ? (
                      <span className="text-xs font-mono text-amber-500 bg-amber-500/10 px-2 py-1 rounded-md">Pending</span>
                    ) : (
                      <span className="text-xs font-mono text-green-500 bg-green-500/10 px-2 py-1 rounded-md">Synced</span>
                    )}
                  </TableCell>
                  <TableCell className="text-right">
                    <Button variant="ghost" size="sm" className="opacity-0 group-hover:opacity-100 transition-opacity text-primary hover:text-primary/80 hover:bg-primary/10">
                      Edit
                    </Button>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </Card>
    </div>
  )
}
