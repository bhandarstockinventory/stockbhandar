import React from 'react';
import { useFormEngine } from '../../../framework/FormEngine';
import { Input, Button, Label } from '@app/ui';
import { commandBus } from '@app/platform';

interface AdjustStockDialogProps {
  productId: string;
  onClose: () => void;
}

export function AdjustStockDialog({ productId, onClose }: AdjustStockDialogProps) {
  const form = useFormEngine({
    defaultValues: {
      amount: '',
      reason: 'Physical Count'
    },
    validate: (values) => {
      const errors: any = {};
      if (!values.amount || isNaN(Number(values.amount))) errors.amount = 'Valid number required';
      if (!values.reason) errors.reason = 'Reason is required';
      return errors;
    },
    onSubmit: async (values) => {
      await commandBus.execute({
        type: 'AdjustStock',
        payload: {
          productId,
          locationId: 'default-location',
          amount: Number(values.amount),
          reason: values.reason
        }
      });
      onClose();
    }
  });

  return (
    <div className="space-y-4">
      <div className="space-y-1">
        <Label>Adjustment Amount (e.g. 5 or -2)</Label>
        <Input 
          type="number"
          value={form.values.amount} 
          onChange={(e: React.ChangeEvent<HTMLInputElement>) => form.handleChange('amount', e.target.value)} 
        />
        {form.errors.amount && <span className="text-xs text-red-500">{form.errors.amount}</span>}
      </div>
      
      <div className="flex flex-col gap-1.5">
        <label className="text-sm font-medium text-retail-text-muted">Reason</label>
        <select 
          className="flex h-10 w-full rounded-md border border-retail-border bg-retail-surface px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-retail-primary"
          value={form.values.reason}
          onChange={(e: React.ChangeEvent<HTMLSelectElement>) => form.handleChange('reason', e.target.value)}
        >
          <option>Physical Count</option>
          <option>Damage / Loss</option>
          <option>Internal Transfer</option>
        </select>
      </div>

      <div className="pt-4 flex justify-end gap-3 border-t border-retail-border mt-4">
        <Button variant="ghost" onClick={onClose}>Cancel</Button>
        <Button onClick={form.handleSubmit} disabled={form.isSubmitting}>Apply Adjustment</Button>
      </div>
    </div>
  );
}
