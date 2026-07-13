import { z } from "zod";
import type { EntityDefinition } from "../../framework/schema";
import { FolderTree } from "lucide-react";

export interface Category {
  id: number;
  name: string;
  description: string;
  isActive: boolean;
}

let MOCK_CATEGORIES: Category[] = [
  { id: 1, name: "Electronics", description: "Gadgets and devices", isActive: true },
  { id: 2, name: "Groceries", description: "Daily consumable items", isActive: true },
  { id: 3, name: "Apparel", description: "Clothing and accessories", isActive: false },
];

export const CategoryDefinition: EntityDefinition<Category> = {
  entity: "Category",
  title: "Categories",
  primaryKey: "id",
  icon: FolderTree,
  
  api: {
    baseKey: "categories",
    fetchList: async () => {
      await new Promise(r => setTimeout(r, 400));
      return { data: MOCK_CATEGORIES, total: MOCK_CATEGORIES.length };
    },
    fetchOne: async (id) => {
      const c = MOCK_CATEGORIES.find(x => x.id === Number(id));
      if (!c) throw new Error("Not found");
      return c;
    },
    create: async (data) => {
      await new Promise(r => setTimeout(r, 500));
      const newItem = { ...data, id: Date.now() } as Category;
      MOCK_CATEGORIES.push(newItem);
      return newItem;
    },
    update: async (id, data) => {
      await new Promise(r => setTimeout(r, 500));
      const idx = MOCK_CATEGORIES.findIndex(x => x.id === Number(id));
      if (idx === -1) throw new Error("Not found");
      MOCK_CATEGORIES[idx] = { ...MOCK_CATEGORIES[idx], ...data };
      return MOCK_CATEGORIES[idx];
    },
    delete: async (id) => {
      await new Promise(r => setTimeout(r, 500));
      MOCK_CATEGORIES = MOCK_CATEGORIES.filter(x => x.id !== Number(id));
    }
  },

  columns: [
    { accessorKey: "name", header: "Category Name" },
    { accessorKey: "description", header: "Description" },
    { 
      accessorKey: "isActive", 
      header: "Status",
      cell: ({ row }) => row.original.isActive ? "Active" : "Inactive"
    },
  ],

  formSchema: z.object({
    name: z.string().min(2, "Name is required"),
    description: z.string().optional(),
    isActive: z.boolean().default(true),
  }),

  formFields: [
    { name: "name", label: "Category Name", type: "text", required: true },
    { name: "description", label: "Description", type: "text" },
    { name: "isActive", label: "Active", type: "switch" }
  ],

  permissions: {
    read: "categories:view",
    create: "categories:create",
    update: "categories:update",
    delete: "categories:delete",
  }
};
