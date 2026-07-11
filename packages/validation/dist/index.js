"use strict";
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// src/index.ts
var index_exports = {};
__export(index_exports, {
  AdjustStockSchema: () => AdjustStockSchema,
  CashIOSchema: () => CashIOSchema,
  CloseSessionSchema: () => CloseSessionSchema,
  CreateCustomerSchema: () => CreateCustomerSchema,
  CreateProductSchema: () => CreateProductSchema,
  CreateSaleSchema: () => CreateSaleSchema,
  CreateStockMoveSchema: () => CreateStockMoveSchema,
  LoginSchema: () => LoginSchema,
  OpenSessionSchema: () => OpenSessionSchema,
  RecordPaymentSchema: () => RecordPaymentSchema,
  RegisterSchema: () => RegisterSchema,
  SaleItemSchema: () => SaleItemSchema,
  UpdateProductSchema: () => UpdateProductSchema
});
module.exports = __toCommonJS(index_exports);

// src/product.schema.ts
var import_zod = require("zod");
var CreateProductSchema = import_zod.z.object({
  name: import_zod.z.string().min(1, "Product name is required").max(255),
  sku: import_zod.z.string().max(100).optional().nullable(),
  barcode: import_zod.z.string().max(100).optional().nullable(),
  price: import_zod.z.number({ error: "Price is required" }).min(0, "Price cannot be negative"),
  costPrice: import_zod.z.number().min(0).optional().default(0),
  gstPercent: import_zod.z.number().min(0).max(100).optional().default(0),
  stock: import_zod.z.number().int().min(0).optional().default(0),
  lowStockThreshold: import_zod.z.number().int().min(0).optional().default(10),
  category: import_zod.z.string().max(100).optional().default("General"),
  productType: import_zod.z.enum(["goods", "service"]).optional().default("goods"),
  weight: import_zod.z.number().min(0).optional().default(0),
  volume: import_zod.z.number().min(0).optional().default(0),
  description: import_zod.z.string().optional().nullable(),
  internalNotes: import_zod.z.string().optional().nullable(),
  reference: import_zod.z.string().max(100).optional().nullable(),
  tags: import_zod.z.string().optional().nullable(),
  trackInventory: import_zod.z.boolean().optional().default(true),
  status: import_zod.z.enum(["active", "draft", "archived"]).optional().default("active"),
  hsnCode: import_zod.z.string().max(20).optional().nullable(),
  unit: import_zod.z.string().max(10).optional().default("pcs"),
  allowFractions: import_zod.z.boolean().optional().default(false),
  imageUrl: import_zod.z.string().optional().nullable(),
  sortOrder: import_zod.z.number().int().optional().default(0)
});
var UpdateProductSchema = CreateProductSchema.partial();

// src/sale.schema.ts
var import_zod2 = require("zod");
var SaleItemSchema = import_zod2.z.object({
  productId: import_zod2.z.number({ error: "Product ID is required" }).int().positive(),
  quantity: import_zod2.z.number({ error: "Quantity is required" }).positive("Quantity must be positive"),
  unitPrice: import_zod2.z.number().min(0).optional()
});
var CreateSaleSchema = import_zod2.z.object({
  customerId: import_zod2.z.number().int().positive().optional().nullable(),
  sessionId: import_zod2.z.number().int().positive().optional().nullable(),
  discountAmount: import_zod2.z.number().min(0).optional().default(0),
  paymentType: import_zod2.z.enum(["cash", "upi", "card", "Customer Account"]).default("cash"),
  items: import_zod2.z.array(SaleItemSchema).min(1, "At least one item is required")
});

// src/customer.schema.ts
var import_zod3 = require("zod");
var CreateCustomerSchema = import_zod3.z.object({
  name: import_zod3.z.string().min(1, "Customer name is required").max(100),
  phone: import_zod3.z.string().max(20).optional().nullable(),
  email: import_zod3.z.string().email("Invalid email format").max(100).optional().nullable()
});
var RecordPaymentSchema = import_zod3.z.object({
  amount: import_zod3.z.number({ error: "Amount is required" }).positive("Amount must be positive")
});

// src/inventory.schema.ts
var import_zod4 = require("zod");
var CreateStockMoveSchema = import_zod4.z.object({
  productId: import_zod4.z.number({ error: "Product ID is required" }).int().positive(),
  qty: import_zod4.z.number({ error: "Quantity is required" }).int().positive("Quantity must be positive"),
  sourceLocationId: import_zod4.z.number({ error: "Source location is required" }).int().positive(),
  destLocationId: import_zod4.z.number({ error: "Destination location is required" }).int().positive(),
  reference: import_zod4.z.string().max(100).optional()
});
var AdjustStockSchema = import_zod4.z.object({
  productId: import_zod4.z.number({ error: "Product ID is required" }).int().positive(),
  change: import_zod4.z.number({ error: "Change amount is required" }).int().refine((val) => val !== 0, "Change cannot be zero"),
  reason: import_zod4.z.string().max(255).optional()
});

// src/auth.schema.ts
var import_zod5 = require("zod");
var LoginSchema = import_zod5.z.object({
  phone: import_zod5.z.string().min(10, "Phone must be at least 10 digits").max(15),
  password: import_zod5.z.string().min(1, "Password is required")
});
var RegisterSchema = import_zod5.z.object({
  businessName: import_zod5.z.string().min(1, "Business name is required").max(255),
  name: import_zod5.z.string().min(1, "Name is required").max(255),
  phone: import_zod5.z.string().min(10, "Phone must be at least 10 digits").max(15),
  password: import_zod5.z.string().min(6, "Password must be at least 6 characters")
});

// src/session.schema.ts
var import_zod6 = require("zod");
var OpenSessionSchema = import_zod6.z.object({
  openingCash: import_zod6.z.number().min(0, "Opening cash cannot be negative").optional().default(0)
});
var CloseSessionSchema = import_zod6.z.object({
  closingCash: import_zod6.z.number({ error: "Closing cash is required" }).min(0),
  closingNote: import_zod6.z.string().optional()
});
var CashIOSchema = import_zod6.z.object({
  type: import_zod6.z.enum(["IN", "OUT"], { error: "Type must be IN or OUT" }),
  amount: import_zod6.z.number({ error: "Amount is required" }).positive("Amount must be positive"),
  reason: import_zod6.z.string().optional()
});
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  AdjustStockSchema,
  CashIOSchema,
  CloseSessionSchema,
  CreateCustomerSchema,
  CreateProductSchema,
  CreateSaleSchema,
  CreateStockMoveSchema,
  LoginSchema,
  OpenSessionSchema,
  RecordPaymentSchema,
  RegisterSchema,
  SaleItemSchema,
  UpdateProductSchema
});
