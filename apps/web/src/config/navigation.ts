import { 
  LayoutDashboard, 
  Boxes, 
  Users, 
  ShoppingCart, 
  Truck, 
  BarChart3, 
  Settings,
  Database
} from "lucide-react";

export interface NavigationItem {
  id: string;
  title: string;
  icon?: React.ElementType;
  route: string;
  permission?: string; // If undefined, available to all
  children?: NavigationItem[];
}

export const WORKSPACE_NAVIGATION: NavigationItem[] = [
  {
    id: "dashboard",
    title: "Dashboard",
    icon: LayoutDashboard,
    route: "/",
    permission: "dashboard:view",
  },
  {
    id: "pos",
    title: "POS",
    icon: ShoppingCart,
    route: "/pos",
  },
  {
    id: "inventory",
    title: "Inventory",
    icon: Boxes,
    route: "/inventory",
    permission: "inventory:view",
    children: [
      { id: "products", title: "Products", route: "/inventory/products", permission: "products:view" },
      { id: "stock", title: "Stock Moves", route: "/inventory/stock", permission: "stock:view" },
    ]
  },
  {
    id: "sales",
    title: "Orders",
    icon: ShoppingCart,
    route: "/sales",
    permission: "sales:view",
  },
  {
    id: "master-data",
    title: "Master Data",
    icon: Database,
    route: "/master-data",
    permission: "masterData:view",
    children: [
      { id: "categories", title: "Categories", route: "/master-data/categories", permission: "categories:view" },
      { id: "brands", title: "Brands", route: "/master-data/brands", permission: "brands:view" },
      { id: "units", title: "Units", route: "/master-data/units", permission: "units:view" },
      { id: "tax-rates", title: "Tax Rates", route: "/master-data/tax-rates", permission: "taxRates:view" },
      { id: "price-lists", title: "Price Lists", route: "/master-data/price-lists", permission: "priceLists:view" },
      { id: "barcodes", title: "Barcodes", route: "/master-data/barcodes", permission: "barcodes:view" },
    ]
  },
  {
    id: "customers",
    title: "Customers",
    icon: Users,
    route: "/customers",
    permission: "customers:view",
  },
  {
    id: "purchasing",
    title: "Procurement",
    icon: Truck,
    route: "/procurement",
    permission: "purchasing:view",
    children: [
      { id: "grn", title: "Goods Receipt", route: "/procurement/grn" }
    ]
  },
  {
    id: "reports",
    title: "Reports",
    icon: BarChart3,
    route: "/reports",
    permission: "reports:view",
  },
  {
    id: "settings",
    title: "Settings",
    icon: Settings,
    route: "/settings",
  }
];
