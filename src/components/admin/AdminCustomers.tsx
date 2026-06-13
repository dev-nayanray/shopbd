'use client';

import React, { useEffect, useState } from 'react';
import {
  Search,
  Mail,
  Phone,
  ShoppingCart,
  Users,
  Eye,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Separator } from '@/components/ui/separator';
import { Skeleton } from '@/components/ui/skeleton';
import { formatPriceShort, formatDate, getStatusColor } from '@/lib/utils-ecommerce';

interface CustomerData {
  id: string;
  name: string | null;
  email: string;
  phone: string | null;
  avatar: string | null;
  role: string;
  loyaltyPoints: number;
  createdAt: string;
  _count?: { orders: number };
  _sum?: { orders: { totalAmount: number } };
}

// Since the API doesn't have a dedicated customers endpoint, 
// we'll use the dashboard data and mock some customer data
const MOCK_CUSTOMERS: CustomerData[] = [
  {
    id: '1',
    name: 'Rahim Ahmed',
    email: 'customer@shopbd.com',
    phone: '+880 1712-345678',
    avatar: null,
    role: 'customer',
    loyaltyPoints: 250,
    createdAt: '2024-01-15T10:30:00Z',
    _count: { orders: 4 },
    _sum: { orders: { totalAmount: 45000 } },
  },
  {
    id: '2',
    name: 'Fatima Begum',
    email: 'customer2@shopbd.com',
    phone: '+880 1713-456789',
    avatar: null,
    role: 'customer',
    loyaltyPoints: 120,
    createdAt: '2024-02-20T08:15:00Z',
    _count: { orders: 2 },
    _sum: { orders: { totalAmount: 18500 } },
  },
  {
    id: '3',
    name: 'Kamal Hossain',
    email: 'kamal@email.com',
    phone: '+880 1714-567890',
    avatar: null,
    role: 'customer',
    loyaltyPoints: 75,
    createdAt: '2024-03-10T14:45:00Z',
    _count: { orders: 1 },
    _sum: { orders: { totalAmount: 12500 } },
  },
  {
    id: '4',
    name: 'Nasreen Akter',
    email: 'nasreen@email.com',
    phone: '+880 1715-678901',
    avatar: null,
    role: 'customer',
    loyaltyPoints: 320,
    createdAt: '2023-12-05T09:00:00Z',
    _count: { orders: 6 },
    _sum: { orders: { totalAmount: 78000 } },
  },
  {
    id: '5',
    name: 'Arif Rahman',
    email: 'arif@email.com',
    phone: '+880 1716-789012',
    avatar: null,
    role: 'customer',
    loyaltyPoints: 45,
    createdAt: '2024-04-18T16:30:00Z',
    _count: { orders: 1 },
    _sum: { orders: { totalAmount: 8900 } },
  },
  {
    id: '6',
    name: 'Sumaiya Khan',
    email: 'sumaiya@email.com',
    phone: '+880 1717-890123',
    avatar: null,
    role: 'customer',
    loyaltyPoints: 180,
    createdAt: '2024-01-28T11:20:00Z',
    _count: { orders: 3 },
    _sum: { orders: { totalAmount: 32000 } },
  },
  {
    id: '7',
    name: 'Tanvir Islam',
    email: 'tanvir@email.com',
    phone: '+880 1718-901234',
    avatar: null,
    role: 'customer',
    loyaltyPoints: 95,
    createdAt: '2024-05-02T07:45:00Z',
    _count: { orders: 2 },
    _sum: { orders: { totalAmount: 21000 } },
  },
  {
    id: '8',
    name: 'Raisa Ahmed',
    email: 'raisa@email.com',
    phone: '+880 1719-012345',
    avatar: null,
    role: 'customer',
    loyaltyPoints: 150,
    createdAt: '2024-03-22T13:10:00Z',
    _count: { orders: 2 },
    _sum: { orders: { totalAmount: 27500 } },
  },
];

export function AdminCustomers() {
  const [customers, setCustomers] = useState<CustomerData[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedCustomer, setSelectedCustomer] = useState<CustomerData | null>(null);
  const [detailDialogOpen, setDetailDialogOpen] = useState(false);

  useEffect(() => {
    // Simulate API call with mock data
    const timer = setTimeout(() => {
      setCustomers(MOCK_CUSTOMERS);
      setLoading(false);
    }, 500);
    return () => clearTimeout(timer);
  }, []);

  const filteredCustomers = customers.filter((c) => {
    if (!search) return true;
    const q = search.toLowerCase();
    return (
      c.name?.toLowerCase().includes(q) ||
      c.email.toLowerCase().includes(q) ||
      c.phone?.includes(q)
    );
  });

  const getInitials = (name: string | null) => {
    if (!name) return '?';
    return name.split(' ').map((n) => n[0]).join('').toUpperCase().slice(0, 2);
  };

  return (
    <div className="p-4 lg:p-6 space-y-6">
      {/* Page Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Customers</h1>
          <p className="text-muted-foreground">
            Manage your customer base. {customers.length} customers total.
          </p>
        </div>
      </div>

      {/* Search */}
      <Card>
        <CardContent className="p-4">
          <div className="relative max-w-sm">
            <Search className="absolute left-2.5 top-2.5 size-4 text-muted-foreground" />
            <Input
              placeholder="Search customers..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9"
            />
          </div>
        </CardContent>
      </Card>

      {/* Customer Stats */}
      <div className="grid gap-4 sm:grid-cols-3">
        <Card>
          <CardContent className="p-4 flex items-center gap-4">
            <div className="flex size-10 items-center justify-center rounded-lg bg-teal-50 dark:bg-teal-950/30">
              <Users className="size-5 text-teal-600" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Total Customers</p>
              <p className="text-2xl font-bold">{customers.length}</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 flex items-center gap-4">
            <div className="flex size-10 items-center justify-center rounded-lg bg-emerald-50 dark:bg-emerald-950/30">
              <ShoppingCart className="size-5 text-emerald-600" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Total Orders</p>
              <p className="text-2xl font-bold">
                {customers.reduce((sum, c) => sum + (c._count?.orders || 0), 0)}
              </p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 flex items-center gap-4">
            <div className="flex size-10 items-center justify-center rounded-lg bg-amber-50 dark:bg-amber-950/30">
              <ShoppingCart className="size-5 text-amber-600" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Total Revenue</p>
              <p className="text-2xl font-bold">
                {formatPriceShort(
                  customers.reduce((sum, c) => sum + (c._sum?.orders.totalAmount || 0), 0)
                )}
              </p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Customer Table */}
      <Card>
        <CardContent className="p-0">
          {loading ? (
            <div className="p-6 space-y-4">
              {Array.from({ length: 5 }).map((_, i) => (
                <div key={i} className="flex items-center gap-4">
                  <Skeleton className="size-10 rounded-full" />
                  <Skeleton className="h-4 w-40" />
                  <Skeleton className="h-4 w-28 ml-auto" />
                </div>
              ))}
            </div>
          ) : filteredCustomers.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16">
              <div className="mb-4 flex size-16 items-center justify-center rounded-full bg-muted">
                <Users className="size-8 text-muted-foreground" />
              </div>
              <h3 className="mb-1 text-lg font-semibold">No customers found</h3>
              <p className="text-sm text-muted-foreground">Try adjusting your search</p>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Customer</TableHead>
                  <TableHead className="hidden sm:table-cell">Email</TableHead>
                  <TableHead className="hidden md:table-cell">Phone</TableHead>
                  <TableHead>Orders</TableHead>
                  <TableHead>Total Spent</TableHead>
                  <TableHead className="hidden lg:table-cell">Joined</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="w-[50px]">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredCustomers.map((customer) => (
                  <TableRow key={customer.id}>
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <Avatar className="size-9">
                          <AvatarImage src={customer.avatar || undefined} />
                          <AvatarFallback className="bg-emerald-100 dark:bg-emerald-950/30 text-emerald-700 dark:text-emerald-400 text-xs font-medium">
                            {getInitials(customer.name)}
                          </AvatarFallback>
                        </Avatar>
                        <div>
                          <p className="text-sm font-medium">{customer.name || 'N/A'}</p>
                          <p className="text-xs text-muted-foreground sm:hidden">{customer.email}</p>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="hidden sm:table-cell text-sm text-muted-foreground">
                      {customer.email}
                    </TableCell>
                    <TableCell className="hidden md:table-cell text-sm text-muted-foreground">
                      {customer.phone || 'N/A'}
                    </TableCell>
                    <TableCell className="text-sm font-medium">
                      {customer._count?.orders || 0}
                    </TableCell>
                    <TableCell className="text-sm font-medium">
                      {formatPriceShort(customer._sum?.orders.totalAmount || 0)}
                    </TableCell>
                    <TableCell className="hidden lg:table-cell text-sm text-muted-foreground">
                      {formatDate(customer.createdAt)}
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant="secondary"
                        className={`text-xs ${getStatusColor('active')}`}
                      >
                        Active
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="size-7"
                        onClick={() => {
                          setSelectedCustomer(customer);
                          setDetailDialogOpen(true);
                        }}
                      >
                        <Eye className="size-3.5" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      {/* Customer Detail Dialog */}
      <Dialog open={detailDialogOpen} onOpenChange={setDetailDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Customer Details</DialogTitle>
            <DialogDescription>View customer information</DialogDescription>
          </DialogHeader>
          {selectedCustomer ? (
            <div className="space-y-4">
              <div className="flex items-center gap-4">
                <Avatar className="size-16">
                  <AvatarImage src={selectedCustomer.avatar || undefined} />
                  <AvatarFallback className="bg-emerald-100 dark:bg-emerald-950/30 text-emerald-700 dark:text-emerald-400 text-lg font-medium">
                    {getInitials(selectedCustomer.name)}
                  </AvatarFallback>
                </Avatar>
                <div>
                  <h3 className="text-lg font-semibold">{selectedCustomer.name || 'N/A'}</h3>
                  <Badge variant="secondary" className={`text-xs capitalize ${getStatusColor('active')}`}>
                    Active Customer
                  </Badge>
                </div>
              </div>

              <Separator />

              <div className="space-y-3 text-sm">
                <div className="flex items-center gap-3">
                  <Mail className="size-4 text-muted-foreground" />
                  <span>{selectedCustomer.email}</span>
                </div>
                {selectedCustomer.phone && (
                  <div className="flex items-center gap-3">
                    <Phone className="size-4 text-muted-foreground" />
                    <span>{selectedCustomer.phone}</span>
                  </div>
                )}
                <div className="flex items-center gap-3">
                  <ShoppingCart className="size-4 text-muted-foreground" />
                  <span>{selectedCustomer._count?.orders || 0} orders</span>
                </div>
              </div>

              <Separator />

              <div className="grid grid-cols-2 gap-4">
                <div className="rounded-lg bg-muted/50 p-3 text-center">
                  <p className="text-xs text-muted-foreground">Total Spent</p>
                  <p className="text-lg font-bold">
                    {formatPriceShort(selectedCustomer._sum?.orders.totalAmount || 0)}
                  </p>
                </div>
                <div className="rounded-lg bg-muted/50 p-3 text-center">
                  <p className="text-xs text-muted-foreground">Loyalty Points</p>
                  <p className="text-lg font-bold">{selectedCustomer.loyaltyPoints}</p>
                </div>
              </div>

              <div className="text-sm">
                <p className="text-muted-foreground">Joined: {formatDate(selectedCustomer.createdAt)}</p>
              </div>
            </div>
          ) : null}
        </DialogContent>
      </Dialog>
    </div>
  );
}
