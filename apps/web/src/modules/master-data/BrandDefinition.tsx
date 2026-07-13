import { z } from "zod";
import type { EntityDefinition } from "../../framework/schema";
import { Tag } from "lucide-react";

export interface Brand {
  id: number;
  name: string;
  manufacturer: string;
  isActive: boolean;
}

let MOCK_BRANDS: Brand[] = [
  { id: 1, name: "Logitech", manufacturer: "Logitech Intl", isActive: true },
  { id: 2, name: "Apple", manufacturer: "Apple Inc", isActive: true },
];

export const BrandDefinition: EntityDefinition<Brand> = {
  entity: "Brand",
  title: "Brands",
  primaryKey: "id",
  icon: Tag,
  
  api: {
    baseKey: "brands",
    fetchList: async () => {
      await new Promise(r => setTimeout(r, 400));
      return { data: MOCK_BRANDS, total: MOCK_BRANDS.length };
    },
    fetchOne: async (id) => {
      const b = MOCK_BRANDS.find(x => x.id === Number(id));
      if (!b) throw new Error("Not found");
      return b;
    },
    create: async (data) => {
      await new Promise(r => setTimeout(r, 500));
      const newItem = { ...data, id: Date.now() } as Brand;
      MOCK_BRANDS.push(newItem);
      return newItem;
    },
    update: async (id, data) => {
      await new Promise(r => setTimeout(r, 500));
      const idx = MOCK_BRANDS.findIndex(x => x.id === Number(id));
      if (idx === -1) throw new Error("Not found");
      MOCK_BRANDS[idx] = { ...MOCK_BRANDS[idx], ...data };
      return MOCK_BRANDS[idx];
    },
    delete: async (id) => {
      await new Promise(r => setTimeout(r, 500));
      MOCK_BRANDS = MOCK_BRANDS.filter(x => x.id !== Number(id));
    }
  },

  columns: [
    { accessorKey: "name", header: "Brand Name" },
    { accessorKey: "manufacturer", header: "Manufacturer" },
    { 
      accessorKey: "isActive", 
      header: "Status",
      cell: ({ row }) => row.original.isActive ? "Active" : "Inactive"
    },
  ],

  formSchema: z.object({
    name: z.string().min(2, "Name is required"),
    manufacturer: z.string().optional(),
    isActive: z.boolean().default(true),
  }),

  formFields: [
    { name: "name", label: "Brand Name", type: "text", required: true },
    { name: "manufacturer", label: "Manufacturer", type: "text" },
    { name: "isActive", label: "Active", type: "switch" }
  ],

  permissions: {
    read: "brands:view",
    create: "brands:create",
    update: "brands:update",
    delete: "brands:delete",
  }
};
