import { z } from "zod";
import type { EntityDefinition } from "../../framework/schema";
import { Percent } from "lucide-react";

export interface TaxRate {
  id: number;
  name: string;
  rate: number;
  type: "GST" | "VAT" | "OTHER";
  isActive: boolean;
}

let MOCK_TAX_RATES: TaxRate[] = [
  { id: 1, name: "GST 0%", rate: 0, type: "GST", isActive: true },
  { id: 2, name: "GST 5%", rate: 5, type: "GST", isActive: true },
  { id: 3, name: "GST 12%", rate: 12, type: "GST", isActive: true },
  { id: 4, name: "GST 18%", rate: 18, type: "GST", isActive: true },
];

export const TaxRateDefinition: EntityDefinition<TaxRate> = {
  entity: "TaxRate",
  title: "Tax Rates",
  primaryKey: "id",
  icon: Percent,
  
  api: {
    baseKey: "taxRates",
    fetchList: async () => {
      await new Promise(r => setTimeout(r, 400));
      return { data: MOCK_TAX_RATES, total: MOCK_TAX_RATES.length };
    },
    fetchOne: async (id) => {
      const t = MOCK_TAX_RATES.find(x => x.id === Number(id));
      if (!t) throw new Error("Not found");
      return t;
    },
    create: async (data) => {
      await new Promise(r => setTimeout(r, 500));
      const newItem = { ...data, id: Date.now() } as TaxRate;
      MOCK_TAX_RATES.push(newItem);
      return newItem;
    },
    update: async (id, data) => {
      await new Promise(r => setTimeout(r, 500));
      const idx = MOCK_TAX_RATES.findIndex(x => x.id === Number(id));
      if (idx === -1) throw new Error("Not found");
      MOCK_TAX_RATES[idx] = { ...MOCK_TAX_RATES[idx], ...data };
      return MOCK_TAX_RATES[idx];
    },
    delete: async (id) => {
      await new Promise(r => setTimeout(r, 500));
      MOCK_TAX_RATES = MOCK_TAX_RATES.filter(x => x.id !== Number(id));
    }
  },

  columns: [
    { accessorKey: "name", header: "Tax Name" },
    { 
      accessorKey: "rate", 
      header: "Rate (%)",
      cell: ({ row }) => `${row.original.rate}%`
    },
    { accessorKey: "type", header: "Tax Type" },
    { 
      accessorKey: "isActive", 
      header: "Status",
      cell: ({ row }) => row.original.isActive ? "Active" : "Inactive"
    },
  ],

  formSchema: z.object({
    name: z.string().min(2, "Name is required"),
    rate: z.number().min(0, "Rate must be positive").max(100, "Rate cannot exceed 100"),
    type: z.enum(["GST", "VAT", "OTHER"]),
    isActive: z.boolean().default(true),
  }),

  formFields: [
    { name: "name", label: "Tax Name", type: "text", required: true },
    { name: "rate", label: "Rate (%)", type: "number", required: true },
    { 
      name: "type", 
      label: "Tax Type", 
      type: "select", 
      options: [
        { label: "GST", value: "GST" },
        { label: "VAT", value: "VAT" },
        { label: "Other", value: "OTHER" },
      ]
    },
    { name: "isActive", label: "Active", type: "switch" }
  ],

  permissions: {
    read: "taxRates:view",
    create: "taxRates:create",
    update: "taxRates:update",
    delete: "taxRates:delete",
  }
};
