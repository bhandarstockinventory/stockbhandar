import React from 'react';
import { useFormEngine } from '../../../framework/FormEngine';
import { Input, Button, Label } from '@app/ui';
import { commandBus } from '@app/platform';
import { posCatalogProjection } from '../../pos/PosModule';

interface ProductDrawerProps {
  productId?: string;
}

export function ProductDrawer({ productId }: ProductDrawerProps) {
  const existingPosData = productId ? posCatalogProjection.getById(productId) : null;

  const form = useFormEngine({
    defaultValues: {
      name: existingPosData?.name || '',
      sku: '', // We could fetch this from productProjection if needed
      barcode: existingPosData?.barcode || '',
      price: existingPosData?.price || ''
    },
    validate: (values) => {
      const errors: any = {};
      if (!values.name) errors.name = 'Name is required';
      if (!values.price) errors.price = 'Price is required';
      return errors;
    },
    onSubmit: async (values) => {
      const payload = {
        name: values.name,
        sku: values.sku,
        businessId: 1, // Defaulting to 1 for MVP local testing
        barcodes: values.barcode ? [{ barcode: values.barcode, barcodeType: 'CUSTOM', isPrimary: true }] : [],
        prices: [{ priceListId: 1, price: parseFloat(values.price as any), currency: 'INR', minimumQuantity: 1 }]
      };
      
      if (productId) {
        await commandBus.execute({
          type: 'UpdateProduct',
          payload: { productId, updates: payload }
        });
      } else {
        await commandBus.execute({
          type: 'CreateProduct',
          payload
        });
      }
    }
  });

  return (
    <div className="flex flex-col h-full">
      <div className="flex-1 overflow-auto space-y-6">
        {/* Core Info Panel */}
        <div className="space-y-4">
          <h3 className="font-semibold text-lg border-b border-border pb-2">Basic Details</h3>
          <div className="space-y-1">
            <Label>Product Name</Label>
            <Input 
              value={form.values.name} 
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => form.handleChange('name', e.target.value)} 
            />
            {form.errors.name && <span className="text-xs text-destructive">{form.errors.name}</span>}
          </div>
          <div className="space-y-1">
            <Label>Price (₹)</Label>
            <Input 
              type="number"
              value={form.values.price} 
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => form.handleChange('price', e.target.value)} 
            />
            {form.errors.price && <span className="text-xs text-destructive">{form.errors.price}</span>}
          </div>
          <div className="flex gap-4">
            <div className="flex-1 space-y-1">
              <Label>SKU</Label>
              <Input 
                value={form.values.sku} 
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => form.handleChange('sku', e.target.value)} 
              />
            </div>
            <div className="flex-1 space-y-1">
              <Label>Barcode</Label>
              <Input 
                value={form.values.barcode} 
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => form.handleChange('barcode', e.target.value)} 
              />
            </div>
          </div>
        </div>

        {/* History / Stock Panel (Only visible if Editing) */}
        {productId && (
          <div className="space-y-4">
            <div className="flex justify-between items-center border-b border-border pb-2">
              <h3 className="font-semibold text-lg">Inventory Status</h3>
              <Button variant="secondary" size="sm" onClick={() => document.dispatchEvent(new CustomEvent('open-adjust-stock', { detail: { productId } }))}>
                Adjust Stock
              </Button>
            </div>
            
            <div className="bg-card border border-border rounded-lg p-4">
              <p className="text-sm text-muted-foreground mb-4">History is read-only. Edits are handled via Stock Adjustments.</p>
              <div className="space-y-3 text-sm font-mono">
                <div className="flex justify-between items-center p-2 rounded bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
                  <span>+100 (GRN-1234)</span>
                  <span className="text-xs opacity-70">12 Oct</span>
                </div>
                <div className="flex justify-between items-center p-2 rounded bg-destructive/10 text-destructive">
                  <span>-2 (Sale_998)</span>
                  <span className="text-xs opacity-70">14 Oct</span>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Action Footer */}
      <div className="pt-4 mt-4 border-t border-border flex justify-end gap-3">
        <span className="text-xs text-muted-foreground self-center mr-auto">
          {form.isDirty ? 'Unsaved changes' : 'All changes saved'}
        </span>
        <Button variant="secondary" onClick={() => form.reset()}>Discard</Button>
        <Button onClick={form.handleSubmit} disabled={!form.isDirty || form.isSubmitting}>
          {form.isSubmitting ? 'Saving...' : 'Save Product'}
        </Button>
      </div>
    </div>
  );
}
