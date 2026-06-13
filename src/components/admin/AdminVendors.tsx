'use client';

import React, { useEffect, useState } from 'react';
import {
  Store,
  Search,
  Filter,
  MoreHorizontal,
  CheckCircle,
  XCircle,
  Eye,
  Edit,
  Star,
  Package,
  TrendingUp,
  DollarSign,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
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
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Separator } from '@/components/ui/separator';
import { Label } from '@/components/ui/label';
import { formatPrice, formatPriceShort, formatDate, getStatusColor } from '@/lib/utils-ecommerce';
import { toast } from 'sonner';
import type { VendorProfile } from '@/types';

export function AdminVendors() {
  const [vendors, setVendors] = useState<VendorProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [selectedVendor, setSelectedVendor] = useState<VendorProfile | null>(null);
  const [detailOpen, setDetailOpen] = useState(false);
  const [commissionRate, setCommissionRate] = useState('');
  const [editCommissionOpen, setEditCommissionOpen] = useState(false);

  const limit = 10;

  useEffect(() => {
    fetchVendors();
  }, [page, search, statusFilter]);

  async function fetchVendors() {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        page: page.toString(),
        limit: limit.toString(),
        ...(search && { search }),
        ...(statusFilter !== 'all' && { status: statusFilter }),
      });
      const res = await fetch(`/api/vendors?${params}`);
      if (res.ok) {
        const json = await res.json();
        setVendors(json.data || []);
        setTotal(json.pagination?.total || 0);
      }
    } catch (error) {
      console.error('Failed to fetch vendors:', error);
    } finally {
      setLoading(false);
    }
  }

  async function handleApproveVendor(vendorId: string, action: 'approved' | 'rejected') {
    try {
      const res = await fetch(`/api/vendors/${vendorId}/approve`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: action }),
      });
      if (res.ok) {
        toast.success(`Vendor ${action === 'approved' ? 'approved' : 'rejected'} successfully`);
        fetchVendors();
      } else {
        toast.error('Failed to update vendor status');
      }
    } catch {
      toast.error('Failed to update vendor status');
    }
  }

  async function handleUpdateCommission() {
    if (!selectedVendor || !commissionRate) return;
    try {
      const res = await fetch(`/api/vendors/${selectedVendor.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ commissionRate: parseFloat(commissionRate) }),
      });
      if (res.ok) {
        toast.success('Commission rate updated successfully');
        setEditCommissionOpen(false);
        fetchVendors();
      } else {
        toast.error('Failed to update commission rate');
      }
    } catch {
      toast.error('Failed to update commission rate');
    }
  }

  const totalPages = Math.ceil(total / limit);

  const statsCards = [
    {
      title: 'Total Vendors',
      value: total.toString(),
      icon: Store,
      gradient: 'from-emerald-500 to-emerald-600',
      bgLight: 'bg-emerald-50 dark:bg-emerald-950/30',
      textColor: 'text-emerald-600',
    },
    {
      title: 'Active Vendors',
      value: vendors.filter((v) => v.status === 'approved' || v.status === 'active').length.toString(),
      icon: CheckCircle,
      gradient: 'from-amber-500 to-amber-600',
      bgLight: 'bg-amber-50 dark:bg-amber-950/30',
      textColor: 'text-amber-600',
    },
    {
      title: 'Pending Approval',
      value: vendors.filter((v) => v.status === 'pending').length.toString(),
      icon: Filter,
      gradient: 'from-teal-500 to-teal-600',
      bgLight: 'bg-teal-50 dark:bg-teal-950/30',
      textColor: 'text-teal-600',
    },
    {
      title: 'Total Sales',
      value: formatPriceShort(vendors.reduce((sum, v) => sum + v.totalSales, 0)),
      icon: TrendingUp,
      gradient: 'from-rose-500 to-rose-600',
      bgLight: 'bg-rose-50 dark:bg-rose-950/30',
      textColor: 'text-rose-600',
    },
  ];

  return (
    <div className="p-4 lg:p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Vendors</h1>
        <p className="text-muted-foreground">Manage marketplace vendors and commissions</p>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {statsCards.map((card) => {
          const Icon = card.icon;
          return (
            <Card key={card.title} className="relative overflow-hidden">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div className="space-y-2">
                    <p className="text-sm font-medium text-muted-foreground">{card.title}</p>
                    <p className="text-2xl font-bold">{card.value}</p>
                  </div>
                  <div className={`flex size-12 items-center justify-center rounded-xl ${card.bgLight}`}>
                    <Icon className={`size-6 ${card.textColor}`} />
                  </div>
                </div>
              </CardContent>
              <div className={`absolute bottom-0 left-0 h-1 w-full bg-gradient-to-r ${card.gradient}`} />
            </Card>
          );
        })}
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="p-4">
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-2.5 top-2.5 size-4 text-muted-foreground" />
              <Input
                placeholder="Search vendors..."
                value={search}
                onChange={(e) => { setSearch(e.target.value); setPage(1); }}
                className="pl-9"
              />
            </div>
            <Select value={statusFilter} onValueChange={(v) => { setStatusFilter(v); setPage(1); }}>
              <SelectTrigger className="w-full sm:w-[180px]">
                <SelectValue placeholder="Filter by status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Statuses</SelectItem>
                <SelectItem value="pending">Pending</SelectItem>
                <SelectItem value="approved">Approved</SelectItem>
                <SelectItem value="active">Active</SelectItem>
                <SelectItem value="suspended">Suspended</SelectItem>
                <SelectItem value="rejected">Rejected</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Vendors Table */}
      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Vendor</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Products</TableHead>
                <TableHead>Sales</TableHead>
                <TableHead>Earnings</TableHead>
                <TableHead>Commission</TableHead>
                <TableHead>Rating</TableHead>
                <TableHead className="w-[50px]"></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                Array.from({ length: 5 }).map((_, i) => (
                  <TableRow key={i}>
                    {Array.from({ length: 8 }).map((_, j) => (
                      <TableCell key={j}><Skeleton className="h-5 w-full" /></TableCell>
                    ))}
                  </TableRow>
                ))
              ) : vendors.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={8} className="text-center py-8 text-muted-foreground">
                    No vendors found
                  </TableCell>
                </TableRow>
              ) : (
                vendors.map((vendor) => (
                  <TableRow key={vendor.id}>
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <Avatar className="size-9">
                          <AvatarFallback className="bg-emerald-100 dark:bg-emerald-950/30 text-emerald-700 dark:text-emerald-400 text-xs">
                            {vendor.storeName?.charAt(0) || 'V'}
                          </AvatarFallback>
                        </Avatar>
                        <div>
                          <p className="font-medium text-sm">{vendor.storeName}</p>
                          <p className="text-xs text-muted-foreground">{vendor.phone || 'No phone'}</p>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant="secondary" className={`text-xs capitalize ${getStatusColor(vendor.status)}`}>
                        {vendor.status}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-sm">
                      <div className="flex items-center gap-1">
                        <Package className="size-3.5 text-muted-foreground" />
                        {vendor.totalProducts}
                      </div>
                    </TableCell>
                    <TableCell className="text-sm font-medium">
                      {formatPriceShort(vendor.totalSales)}
                    </TableCell>
                    <TableCell className="text-sm font-medium text-emerald-600">
                      {formatPriceShort(vendor.totalEarnings)}
                    </TableCell>
                    <TableCell className="text-sm">
                      {vendor.commissionRate}%
                    </TableCell>
                    <TableCell className="text-sm">
                      <div className="flex items-center gap-1">
                        <Star className="size-3.5 fill-amber-400 text-amber-400" />
                        {vendor.rating.toFixed(1)}
                      </div>
                    </TableCell>
                    <TableCell>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon" className="size-8">
                            <MoreHorizontal className="size-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem
                            className="cursor-pointer"
                            onClick={() => { setSelectedVendor(vendor); setDetailOpen(true); }}
                          >
                            <Eye className="mr-2 size-4" />
                            View Details
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            className="cursor-pointer"
                            onClick={() => {
                              setSelectedVendor(vendor);
                              setCommissionRate(vendor.commissionRate.toString());
                              setEditCommissionOpen(true);
                            }}
                          >
                            <Edit className="mr-2 size-4" />
                            Edit Commission
                          </DropdownMenuItem>
                          {(vendor.status === 'pending' || vendor.status === 'rejected') && (
                            <DropdownMenuItem
                              className="cursor-pointer text-emerald-600"
                              onClick={() => handleApproveVendor(vendor.id, 'approved')}
                            >
                              <CheckCircle className="mr-2 size-4" />
                              Approve
                            </DropdownMenuItem>
                          )}
                          {(vendor.status === 'pending' || vendor.status === 'approved' || vendor.status === 'active') && (
                            <DropdownMenuItem
                              className="cursor-pointer text-red-600"
                              onClick={() => handleApproveVendor(vendor.id, 'rejected')}
                            >
                              <XCircle className="mr-2 size-4" />
                              Reject
                            </DropdownMenuItem>
                          )}
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex items-center justify-between px-4 py-3 border-t">
            <p className="text-sm text-muted-foreground">
              Showing {(page - 1) * limit + 1} to {Math.min(page * limit, total)} of {total}
            </p>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="icon"
                className="size-8"
                disabled={page <= 1}
                onClick={() => setPage(page - 1)}
              >
                <ChevronLeft className="size-4" />
              </Button>
              <span className="text-sm font-medium">{page} / {totalPages}</span>
              <Button
                variant="outline"
                size="icon"
                className="size-8"
                disabled={page >= totalPages}
                onClick={() => setPage(page + 1)}
              >
                <ChevronRight className="size-4" />
              </Button>
            </div>
          </div>
        )}
      </Card>

      {/* Vendor Detail Dialog */}
      <Dialog open={detailOpen} onOpenChange={setDetailOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Vendor Details</DialogTitle>
            <DialogDescription>Detailed information about the vendor</DialogDescription>
          </DialogHeader>
          {selectedVendor && (
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <Avatar className="size-14">
                  <AvatarFallback className="bg-emerald-100 dark:bg-emerald-950/30 text-emerald-700 text-xl">
                    {selectedVendor.storeName?.charAt(0) || 'V'}
                  </AvatarFallback>
                </Avatar>
                <div>
                  <h3 className="font-semibold text-lg">{selectedVendor.storeName}</h3>
                  <Badge variant="secondary" className={`text-xs capitalize ${getStatusColor(selectedVendor.status)}`}>
                    {selectedVendor.status}
                  </Badge>
                </div>
              </div>
              <Separator />
              <div className="grid grid-cols-2 gap-3 text-sm">
                <div><span className="text-muted-foreground">Phone:</span> {selectedVendor.phone || 'N/A'}</div>
                <div><span className="text-muted-foreground">Address:</span> {selectedVendor.address || 'N/A'}</div>
                <div><span className="text-muted-foreground">Products:</span> {selectedVendor.totalProducts}</div>
                <div><span className="text-muted-foreground">Sales:</span> {formatPriceShort(selectedVendor.totalSales)}</div>
                <div><span className="text-muted-foreground">Earnings:</span> {formatPriceShort(selectedVendor.totalEarnings)}</div>
                <div><span className="text-muted-foreground">Balance:</span> {formatPriceShort(selectedVendor.balance)}</div>
                <div><span className="text-muted-foreground">Commission:</span> {selectedVendor.commissionRate}%</div>
                <div><span className="text-muted-foreground">Rating:</span> {selectedVendor.rating.toFixed(1)} ({selectedVendor.totalReviews} reviews)</div>
                <div><span className="text-muted-foreground">Website:</span> {selectedVendor.website || 'N/A'}</div>
                <div><span className="text-muted-foreground">Joined:</span> {formatDate(selectedVendor.createdAt)}</div>
              </div>
              {selectedVendor.description && (
                <>
                  <Separator />
                  <div>
                    <p className="text-sm text-muted-foreground mb-1">Description</p>
                    <p className="text-sm">{selectedVendor.description}</p>
                  </div>
                </>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Edit Commission Dialog */}
      <Dialog open={editCommissionOpen} onOpenChange={setEditCommissionOpen}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle>Edit Commission Rate</DialogTitle>
            <DialogDescription>
              Set commission rate for {selectedVendor?.storeName}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Commission Rate (%)</Label>
              <Input
                type="number"
                min="0"
                max="100"
                step="0.5"
                value={commissionRate}
                onChange={(e) => setCommissionRate(e.target.value)}
                placeholder="e.g., 10"
              />
            </div>
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setEditCommissionOpen(false)}>Cancel</Button>
              <Button className="bg-emerald-600 hover:bg-emerald-700" onClick={handleUpdateCommission}>Save</Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
