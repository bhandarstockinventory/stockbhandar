import { z } from "zod";
import type { ColumnDef } from "@tanstack/react-table";
import type { FieldType } from "./form/FieldRegistry";

export interface FormFieldDef {
  name: string;
  label: string;
  type: FieldType;
  placeholder?: string;
  description?: string;
  options?: { label: string; value: string | number }[]; // For selects/radios
  required?: boolean;
}

export interface FilterDef {
  id: string;
  label: string;
  type: "text" | "select" | "date" | "boolean";
  options?: { label: string; value: string }[];
}

export interface CommandDef<TData> {
  id: string;
  label: string;
  icon?: any; // React.ComponentType or string
  action: (rows: TData[]) => void;
  requireSelection?: boolean;
}

export interface EntityDefinition<TData = any> {
  entity: string;
  title: string;
  primaryKey: keyof TData;
  icon?: any; // React.ComponentType (e.g. from lucide-react)
  
  // API bindings for React Query
  api: {
    baseKey: string; // The query key (e.g., 'products')
    fetchList: (params?: any) => Promise<{ data: TData[], total: number }>;
    fetchOne: (id: string | number) => Promise<TData>;
    create: (data: Partial<TData>) => Promise<TData>;
    update: (id: string | number, data: Partial<TData>) => Promise<TData>;
    delete: (id: string | number) => Promise<void>;
  };

  // Routes for navigation
  routes?: {
    list: string;
    create?: string;
    edit?: (id: string | number) => string;
    detail?: (id: string | number) => string;
  };

  // Table Configuration
  columns: ColumnDef<TData>[];
  filters?: FilterDef[];
  searchFields?: (keyof TData)[];
  
  // Custom Commands / Actions
  commands?: CommandDef<TData>[];

  // Form Configuration
  formSchema: z.ZodType<any>;
  formFields: FormFieldDef[];

  // RBAC
  permissions: {
    read: string;
    create: string;
    update: string;
    delete: string;
  };
}
