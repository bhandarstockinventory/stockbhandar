import { z } from "zod";
import type { EntityDefinition } from "../../framework/schema";
import { Badge } from "@app/ui";

import { Package } from "lucide-react";

// Dummy Product Type
export interface Product {
  id: number;
  name: string;
  sku: string;
  price: number;
  stock: number;
  status: "ACTIVE" | "ARCHIVED";
  categoryId: number;
  brandId: number;
  unitId: number;
  taxRateId: number;
}

// Dummy Database
let MOCK_PRODUCTS: Product[] = [
  { id: 1, name: "Wireless Keyboard", sku: "WK-001", price: 45.99, stock: 120, status: "ACTIVE", categoryId: 1, brandId: 1, unitId: 1, taxRateId: 4 },
  { id: 2, name: "Ergonomic Mouse", sku: "EM-002", price: 29.99, stock: 45, status: "ACTIVE", categoryId: 1, brandId: 1, unitId: 1, taxRateId: 4 },
  { id: 3, name: "USB-C Hub", sku: "UH-003", price: 19.99, stock: 0, status: "ARCHIVED", categoryId: 1, brandId: 2, unitId: 1, taxRateId: 4 },
];

export const ProductDefinition: EntityDefinition<Product> = {
  entity: "Product",
  title: "Products",
  primaryKey: "id",
  icon: Package,
  
  // API Bindings (Mocked for now)
  api: {
    baseKey: "products",
    fetchList: async () => {
      await new Promise(r => setTimeout(r, 500));
      return { data: MOCK_PRODUCTS, total: MOCK_PRODUCTS.length };
    },
    fetchOne: async (id) => {
      const p = MOCK_PRODUCTS.find(p => p.id === Number(id));
      if (!p) throw new Error("Not found");
      return p;
    },
    create: async (data) => {
      await new Promise(r => setTimeout(r, 800));
      const newProduct = { ...data, id: Date.now() } as Product;
      MOCK_PRODUCTS.push(newProduct);
      return newProduct;
    },
    update: async (id, data) => {
      await new Promise(r => setTimeout(r, 800));
      const idx = MOCK_PRODUCTS.findIndex(p => p.id === Number(id));
      if (idx === -1) throw new Error("Not found");
      MOCK_PRODUCTS[idx] = { ...MOCK_PRODUCTS[idx], ...data };
      return MOCK_PRODUCTS[idx];
    },
    delete: async (id) => {
      MOCK_PRODUCTS = MOCK_PRODUCTS.filter(p => p.id !== Number(id));
    }
  },

  // Table Columns
  columns: [
    {
      accessorKey: "name",
      header: "Product Name",
    },
    {
      accessorKey: "sku",
      header: "SKU",
    },
    {
      accessorKey: "price",
      header: "Price",
      cell: ({ row }) => `₹${row.original.price.toFixed(2)}`
    },
    {
      accessorKey: "stock",
      header: "Stock",
      cell: ({ row }) => (
        <Badge variant={row.original.stock > 10 ? "default" : "destructive"}>
          {row.original.stock}
        </Badge>
      )
    },
    {
      accessorKey: "status",
      header: "Status",
    },
  ],

  // Form Validation
  formSchema: z.object({
    name: z.string().min(2, "Name must be at least 2 characters"),
    sku: z.string().min(1, "SKU is required"),
    price: z.number().min(0),
    stock: z.number().min(0),
    categoryId: z.coerce.number().min(1, "Category is required"),
    brandId: z.coerce.number().min(1, "Brand is required"),
    unitId: z.coerce.number().min(1, "Unit is required"),
    taxRateId: z.coerce.number().min(1, "Tax rate is required"),
  }),

  // Form Layout Metadata
  formFields: [
    { name: "name", label: "Product Name", type: "text", required: true, placeholder: "e.g. Wireless Keyboard" },
    { name: "sku", label: "SKU", type: "text", required: true },
    { name: "price", label: "Selling Price", type: "number", required: true },
    { name: "stock", label: "Current Stock", type: "number", required: true },
    { 
      name: "categoryId", 
      label: "Category", 
      type: "select", 
      options: [
        { label: "Electronics", value: 1 },
        { label: "Groceries", value: 2 },
        { label: "Apparel", value: 3 },
      ],
      required: true 
    },
    { 
      name: "brandId", 
      label: "Brand", 
      type: "select", 
      options: [
        { label: "Logitech", value: 1 },
        { label: "Apple", value: 2 },
      ],
      required: true 
    },
    { 
      name: "unitId", 
      label: "Unit", 
      type: "select", 
      options: [
        { label: "Pieces (PCS)", value: 1 },
        { label: "Kilograms (KG)", value: 2 },
      ],
      required: true 
    },
    { 
      name: "taxRateId", 
      label: "Tax Rate", 
      type: "select", 
      options: [
        { label: "GST 0%", value: 1 },
        { label: "GST 5%", value: 2 },
        { label: "GST 12%", value: 3 },
        { label: "GST 18%", value: 4 },
      ],
      required: true 
    },
  ],

  // Permissions (RBAC keys)
  permissions: {
    read: "products:view",
    create: "products:create",
    update: "products:update",
    delete: "products:delete",
  }
};
