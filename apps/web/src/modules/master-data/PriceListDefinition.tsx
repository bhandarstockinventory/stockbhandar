import { z } from "zod";
import type { EntityDefinition } from "../../framework/schema";
import { ListTree } from "lucide-react";

export interface PriceList {
  id: number;
  name: string;
  type: "RETAIL" | "WHOLESALE" | "DEALER" | "PROMOTION";
  isActive: boolean;
}

let MOCK_PRICE_LISTS: PriceList[] = [
  { id: 1, name: "Standard Retail", type: "RETAIL", isActive: true },
  { id: 2, name: "Wholesale Tier 1", type: "WHOLESALE", isActive: true },
];

export const PriceListDefinition: EntityDefinition<PriceList> = {
  entity: "PriceList",
  title: "Price Lists",
  primaryKey: "id",
  icon: ListTree,
  
  api: {
    baseKey: "priceLists",
    fetchList: async () => {
      await new Promise(r => setTimeout(r, 400));
      return { data: MOCK_PRICE_LISTS, total: MOCK_PRICE_LISTS.length };
    },
    fetchOne: async (id) => {
      const p = MOCK_PRICE_LISTS.find(x => x.id === Number(id));
      if (!p) throw new Error("Not found");
      return p;
    },
    create: async (data) => {
      await new Promise(r => setTimeout(r, 500));
      const newItem = { ...data, id: Date.now() } as PriceList;
      MOCK_PRICE_LISTS.push(newItem);
      return newItem;
    },
    update: async (id, data) => {
      await new Promise(r => setTimeout(r, 500));
      const idx = MOCK_PRICE_LISTS.findIndex(x => x.id === Number(id));
      if (idx === -1) throw new Error("Not found");
      MOCK_PRICE_LISTS[idx] = { ...MOCK_PRICE_LISTS[idx], ...data };
      return MOCK_PRICE_LISTS[idx];
    },
    delete: async (id) => {
      await new Promise(r => setTimeout(r, 500));
      MOCK_PRICE_LISTS = MOCK_PRICE_LISTS.filter(x => x.id !== Number(id));
    }
  },

  columns: [
    { accessorKey: "name", header: "Price List Name" },
    { accessorKey: "type", header: "Type" },
    { 
      accessorKey: "isActive", 
      header: "Status",
      cell: ({ row }) => row.original.isActive ? "Active" : "Inactive"
    },
  ],

  formSchema: z.object({
    name: z.string().min(2, "Name is required"),
    type: z.enum(["RETAIL", "WHOLESALE", "DEALER", "PROMOTION"]),
    isActive: z.boolean().default(true),
  }),

  formFields: [
    { name: "name", label: "Price List Name", type: "text", required: true },
    { 
      name: "type", 
      label: "List Type", 
      type: "select", 
      options: [
        { label: "Retail", value: "RETAIL" },
        { label: "Wholesale", value: "WHOLESALE" },
        { label: "Dealer", value: "DEALER" },
        { label: "Promotion", value: "PROMOTION" },
      ]
    },
    { name: "isActive", label: "Active", type: "switch" }
  ],

  permissions: {
    read: "priceLists:view",
    create: "priceLists:create",
    update: "priceLists:update",
    delete: "priceLists:delete",
  }
};
