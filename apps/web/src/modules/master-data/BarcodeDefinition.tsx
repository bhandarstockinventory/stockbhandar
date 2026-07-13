import { z } from "zod";
import type { EntityDefinition } from "../../framework/schema";
import { Barcode } from "lucide-react";

export interface ProductBarcode {
  id: number;
  productId: number;
  productName: string; // denormalized for mock UI
  barcode: string;
  type: "EAN13" | "UPC" | "CUSTOM" | "QR";
}

let MOCK_BARCODES: ProductBarcode[] = [];

export const BarcodeDefinition: EntityDefinition<ProductBarcode> = {
  entity: "Barcode",
  title: "Product Barcodes",
  primaryKey: "id",
  icon: Barcode,
  
  api: {
    baseKey: "barcodes",
    fetchList: async () => {
      await new Promise(r => setTimeout(r, 400));
      return { data: MOCK_BARCODES, total: MOCK_BARCODES.length };
    },
    fetchOne: async (id) => {
      const b = MOCK_BARCODES.find(x => x.id === Number(id));
      if (!b) throw new Error("Not found");
      return b;
    },
    create: async (data) => {
      await new Promise(r => setTimeout(r, 500));
      const newItem = { 
        ...data, 
        id: Date.now(),
        // Mock lookup
        productName: data.productId === 1 ? "Wireless Keyboard" : "Ergonomic Mouse" 
      } as ProductBarcode;
      MOCK_BARCODES.push(newItem);
      return newItem;
    },
    update: async (id, data) => {
      await new Promise(r => setTimeout(r, 500));
      const idx = MOCK_BARCODES.findIndex(x => x.id === Number(id));
      if (idx === -1) throw new Error("Not found");
      MOCK_BARCODES[idx] = { ...MOCK_BARCODES[idx], ...data };
      return MOCK_BARCODES[idx];
    },
    delete: async (id) => {
      await new Promise(r => setTimeout(r, 500));
      MOCK_BARCODES = MOCK_BARCODES.filter(x => x.id !== Number(id));
    }
  },

  columns: [
    { accessorKey: "barcode", header: "Barcode" },
    { accessorKey: "productName", header: "Product" },
    { accessorKey: "type", header: "Barcode Type" },
  ],

  formSchema: z.object({
    productId: z.coerce.number().min(1, "Product is required"),
    barcode: z.string().min(2, "Barcode is required"),
    type: z.enum(["EAN13", "UPC", "CUSTOM", "QR"]),
  }),

  formFields: [
    { 
      name: "productId", 
      label: "Product", 
      type: "select", 
      // In a real app, this would be an async lookup or reference field
      options: [
        { label: "Wireless Keyboard", value: 1 },
        { label: "Ergonomic Mouse", value: 2 },
      ],
      required: true 
    },
    { name: "barcode", label: "Barcode Value", type: "text", required: true },
    { 
      name: "type", 
      label: "Type", 
      type: "select", 
      options: [
        { label: "EAN-13", value: "EAN13" },
        { label: "UPC", value: "UPC" },
        { label: "Custom", value: "CUSTOM" },
        { label: "QR Code", value: "QR" },
      ]
    }
  ],

  permissions: {
    read: "barcodes:view",
    create: "barcodes:create",
    update: "barcodes:update",
    delete: "barcodes:delete",
  }
};
