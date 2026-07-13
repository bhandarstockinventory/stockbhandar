import React from 'react';

// Helpers
const createStub = (name: string, tag: string = 'div') => {
  const component = React.forwardRef<any, any>((props, ref) => {
    return React.createElement(tag, { ref, ...props });
  });
  component.displayName = name;
  return component;
};

// Basic Components
export const Button = createStub('Button', 'button');
export const Input = createStub('Input', 'input');
export const Label = createStub('Label', 'label');
export const Badge = createStub('Badge', 'span');

// Card Components
export const Card = createStub('Card');
export const CardContent = createStub('CardContent');
export const CardHeader = createStub('CardHeader');
export const CardTitle = createStub('CardTitle', 'h3');

// Table Components
export const Table = createStub('Table', 'table');
export const TableHeader = createStub('TableHeader', 'thead');
export const TableBody = createStub('TableBody', 'tbody');
export const TableRow = createStub('TableRow', 'tr');
export const TableHead = createStub('TableHead', 'th');
export const TableCell = createStub('TableCell', 'td');

// Sheet / Dialog Components
export const Sheet = ({ children, ...props }: any) => React.createElement('div', props, children);
export const SheetContent = createStub('SheetContent');
export const SheetHeader = createStub('SheetHeader');
export const SheetTitle = createStub('SheetTitle', 'h2');
export const SheetDescription = createStub('SheetDescription', 'p');
export const SheetTrigger = createStub('SheetTrigger', 'button');

// Sidebar Components
export const SidebarProvider = ({ children, ...props }: any) => React.createElement('div', props, children);
export const Sidebar = createStub('Sidebar');
export const SidebarContent = createStub('SidebarContent');
export const SidebarGroup = createStub('SidebarGroup');
export const SidebarGroupContent = createStub('SidebarGroupContent');
export const SidebarRail = createStub('SidebarRail');
export const SidebarGroupLabel = createStub('SidebarGroupLabel', 'div');
export const SidebarMenu = createStub('SidebarMenu');
export const SidebarMenuItem = createStub('SidebarMenuItem');
export const SidebarMenuButton = createStub('SidebarMenuButton', 'button');
export const SidebarHeader = createStub('SidebarHeader');
export const SidebarFooter = createStub('SidebarFooter');

// Notification Components
export const Toaster = (props: any) => React.createElement('div', { id: 'toaster-stub', ...props });
export const toast = (message: string) => console.log('[Toast stub]', message);

// Breadcrumb Components
export const Breadcrumb = createStub('Breadcrumb');
export const BreadcrumbItem = createStub('BreadcrumbItem');
export const BreadcrumbLink = createStub('BreadcrumbLink', 'a');
export const BreadcrumbList = createStub('BreadcrumbList');
export const BreadcrumbPage = createStub('BreadcrumbPage');
export const BreadcrumbSeparator = createStub('BreadcrumbSeparator');
export const Separator = createStub('Separator');
export const SidebarTrigger = createStub('SidebarTrigger', 'button');

// Form Components
export const Form = ({ children, ...props }: any) => React.createElement('form', props, children);
export const FormItem = createStub('FormItem');
export const FormLabel = createStub('FormLabel', 'label');
export const FormControl = createStub('FormControl');
export const FormMessage = createStub('FormMessage', 'p');

// Dropdown Menu Components
export const DropdownMenu = ({ children, ...props }: any) => React.createElement('div', props, children);
export const DropdownMenuContent = createStub('DropdownMenuContent');
export const DropdownMenuItem = createStub('DropdownMenuItem');
export const DropdownMenuTrigger = createStub('DropdownMenuTrigger', 'button');

// ScrollArea Component
export const ScrollArea = createStub('ScrollArea');

// Command Dialog Components
export const CommandDialog = ({ children, ...props }: any) => React.createElement('div', props, children);
export const CommandEmpty = createStub('CommandEmpty');
export const CommandGroup = createStub('CommandGroup');
export const CommandInput = createStub('CommandInput', 'input');
export const CommandItem = createStub('CommandItem');
export const CommandList = createStub('CommandList');
