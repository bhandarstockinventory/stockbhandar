import * as React from "react";
import { useFormContext, Controller } from "react-hook-form";
import { FormItem, FormLabel, FormControl, FormMessage, Input } from "@app/ui";

export type FieldType = "text" | "number" | "currency" | "barcode" | "select" | "date" | "switch" | "image";

export interface FieldRendererProps {
  name: string;
  label: string;
  placeholder?: string;
  description?: string;
  options?: { label: string; value: string | number }[];
  required?: boolean;
}

// Default Text Field
const TextField: React.FC<FieldRendererProps> = ({ name, label, placeholder }) => {
  const { control } = useFormContext();
  return (
    <Controller
      control={control}
      name={name}
      render={({ field }) => (
        <FormItem>
          <FormLabel>{label}</FormLabel>
          <FormControl>
            <Input placeholder={placeholder} {...field} value={field.value || ''} />
          </FormControl>
          <FormMessage />
        </FormItem>
      )}
    />
  );
};

// Default Number Field
const NumberField: React.FC<FieldRendererProps> = ({ name, label, placeholder }) => {
  const { control } = useFormContext();
  return (
    <Controller
      control={control}
      name={name}
      render={({ field }) => (
        <FormItem>
          <FormLabel>{label}</FormLabel>
          <FormControl>
            <Input 
              type="number" 
              placeholder={placeholder} 
              {...field} 
              value={field.value || ''}
              onChange={(e) => field.onChange(e.target.valueAsNumber || 0)}
            />
          </FormControl>
          <FormMessage />
        </FormItem>
      )}
    />
  );
};

// The Registry Map
export const FieldRegistry: Record<FieldType, React.FC<FieldRendererProps>> = {
  text: TextField,
  number: NumberField,
  currency: NumberField, // Mock fallback for now
  barcode: TextField,    // Mock fallback
  select: TextField,     // Mock fallback
  date: TextField,       // Mock fallback
  switch: TextField,     // Mock fallback
  image: TextField,      // Mock fallback
};

/**
 * Allows external modules to register new custom fields (e.g. GST selector)
 * without touching the core framework.
 */
export const registerField = (type: FieldType | string, renderer: React.FC<FieldRendererProps>) => {
  (FieldRegistry as any)[type] = renderer;
};
