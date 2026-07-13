import React, { useState, useEffect } from 'react';
import { useWindowManager } from '../../../contexts/WindowManager';
import { 
  Button,
  Input,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  Badge
} from '@app/ui';
import { MoreHorizontal, Plus, Search, Filter } from 'lucide-react';
import { directoryProjection } from '../CrmModule';
import type { CustomerDirectoryEntry } from '@app/crm';
import { CustomerDrawer } from './CustomerDrawer';

export function CustomersWorkspace() {
  const { openDrawer } = useWindowManager();
  const [customers, setCustomers] = useState<CustomerDirectoryEntry[]>([]);
  const [search, setSearch] = useState('');

  useEffect(() => {
    setCustomers(directoryProjection.getAll());
    
    const onOpenDrawer = (e: any) => {
      const customerId = e.detail?.customerId;
      const initialTab = e.detail?.tab || 'overview';
      openDrawer(
        'customer-drawer', 
        customerId ? 'Edit Customer' : 'New Customer', 
        <CustomerDrawer customerId={customerId} initialTab={initialTab} />
      );
    };
    
    document.addEventListener('open-customer-drawer', onOpenDrawer);
    return () => {
      document.removeEventListener('open-customer-drawer', onOpenDrawer);
    };
  }, [openDrawer]);

  const filteredCustomers = customers.filter(c => 
    c.name.toLowerCase().includes(search.toLowerCase()) || 
    (c.phone && c.phone.includes(search)) ||
    (c.email && c.email.toLowerCase().includes(search.toLowerCase()))
  );

  return (
    <div className="h-full flex flex-col p-8 bg-background">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Customer Directory</h1>
          <p className="text-muted-foreground mt-1 text-sm">Manage customers, view purchase history, and run loyalty programs.</p>
        </div>
        <Button onClick={() => document.dispatchEvent(new CustomEvent('open-customer-drawer'))}>
          <Plus className="h-4 w-4 mr-2" />
          Add Customer
        </Button>
      </div>

      <div className="flex items-center justify-between mb-6">
        <div className="relative w-72">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input 
            placeholder="Search customers..." 
            className="pl-9" 
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <Button variant="outline">
          <Filter className="h-4 w-4 mr-2" />
          Filter
        </Button>
      </div>

      <div className="border rounded-lg bg-card flex-1 overflow-auto">
        <Table>
          <TableHeader className="bg-muted/50 sticky top-0">
            <TableRow>
              <TableHead>Customer Name</TableHead>
              <TableHead>Phone</TableHead>
              <TableHead>Email</TableHead>
              <TableHead>Loyalty Tier</TableHead>
              <TableHead className="text-right">Lifetime Value</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredCustomers.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} className="h-24 text-center text-muted-foreground">
                  No customers found.
                </TableCell>
              </TableRow>
            ) : (
              filteredCustomers.map((c) => (
                <TableRow 
                  key={c.id} 
                  className="cursor-pointer hover:bg-muted/50"
                  onClick={() => document.dispatchEvent(new CustomEvent('open-customer-drawer', { detail: { customerId: c.id } }))}
                >
                  <TableCell className="font-medium">{c.name}</TableCell>
                  <TableCell className="text-muted-foreground font-mono text-sm">{c.phone || '-'}</TableCell>
                  <TableCell className="text-muted-foreground">{c.email || '-'}</TableCell>
                  <TableCell>
                    <Badge variant="outline" className="bg-primary/10 text-primary hover:bg-primary/20 border-primary/20">
                      {c.loyaltyTier}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right font-mono text-emerald-600 dark:text-emerald-400 font-medium">
                    ₹{c.lifetimeValue.toFixed(2)}
                  </TableCell>
                  <TableCell className="text-right">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild onClick={(e) => e.stopPropagation()}>
                        <Button variant="ghost" className="h-8 w-8 p-0">
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem onClick={(e) => {
                          e.stopPropagation();
                          document.dispatchEvent(new CustomEvent('start-sale-with-customer', { detail: { customerId: c.id } }));
                        }}>
                          Start New Sale
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={(e) => {
                          e.stopPropagation();
                          document.dispatchEvent(new CustomEvent('open-customer-drawer', { detail: { customerId: c.id } }));
                        }}>
                          View Profile
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
