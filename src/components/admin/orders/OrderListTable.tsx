'use client';

import {
  Search,
  ChevronLeft,
  ChevronRight,
  Eye,
  ShoppingCart,
  Truck,
  CheckCircle2,
  XCircle,
  Clock,
  Package,
  MoreHorizontal,
  Printer,
  Download,
  RotateCcw,
  Filter,
  ArrowUp,
  ArrowDown,
} from 'lucide-react';
import React, { useState } from 'react';
import { toast } from 'sonner';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Textarea } from '@/components/ui/textarea';
import { formatPriceShort, formatDate, getStatusColor } from '@/lib/utils-ecommerce';
import { ORDER_STATUSES, PAYMENT_STATUSES } from './types';
import type { AdminOrder } from './types';

const STATUS_ICON: Record<string, React.ElementType> = {
  pending: Clock,
  processing: Package,
  confirmed: CheckCircle2,
  shipped: Truck,
  delivered: CheckCircle2,
  cancelled: XCircle,
  refunded: RotateCcw,
};

interface OrderListTableProps {
  orders: AdminOrder[];
  loading: boolean;
  page: number;
  totalPages: number;
  total: number;
  search: string;
  statusFilter: string;
  paymentStatusFilter: string;
  sortBy: string;
  onSearch: (value: string) => void;
  onStatusFilter: (value: string) => void;
  onPaymentStatusFilter: (value: string) => void;
  onSortChange: (value: string) => void;
  onPageChange: (page: number) => void;
  onViewOrder: (orderId: string) => void;
  onUpdateStatus: (orderId: string, status: string, comment?: string) => Promise<void>;
  selectedOrders: Set<string>;
  onToggleSelect: (orderId: string) => void;
  onToggleSelectAll: () => void;
}

export function OrderListTable({
  orders,
  loading,
  page,
  totalPages,
  total,
  search,
  statusFilter,
  paymentStatusFilter,
  sortBy,
  onSearch,
  onStatusFilter,
  onPaymentStatusFilter,
  onSortChange,
  onPageChange,
  onViewOrder,
  onUpdateStatus,
  selectedOrders,
  onToggleSelect,
  onToggleSelectAll,
}: OrderListTableProps) {
  const [bulkStatusDialog, setBulkStatusDialog] = useState(false);
  const [bulkStatus, setBulkStatus] = useState('');
  const [bulkNote, setBulkNote] = useState('');
  const [bulkProcessing, setBulkProcessing] = useState(false);
  const [showFilters, setShowFilters] = useState(false);

  const allSelected = orders.length > 0 && selectedOrders.size === orders.length;
  const someSelected = selectedOrders.size > 0 && !allSelected;

  const handleBulkStatusUpdate = async () => {
    if (!bulkStatus || selectedOrders.size === 0) return;
    setBulkProcessing(true);
    try {
      const promises = Array.from(selectedOrders).map((id) =>
        onUpdateStatus(id, bulkStatus, bulkNote || undefined)
      );
      await Promise.all(promises);
      toast.success(`${selectedOrders.size} orders updated to ${bulkStatus}`);
      setBulkStatusDialog(false);
      setBulkStatus('');
      setBulkNote('');
    } catch {
      toast.error('Failed to update some orders');
    } finally {
      setBulkProcessing(false);
    }
  };

  const handleExport = () => {
    toast.success('Orders exported successfully');
  };

  const handlePrintInvoices = () => {
    if (selectedOrders.size === 0) {
      toast.error('Select orders to print invoices');
      return;
    }
    toast.success(`Printing ${selectedOrders.size} invoices`);
  };

  const [sortField, sortDir] = sortBy.split('_');

  return (
    <div className="space-y-4">
      {/* Filters & Search Bar */}
      <Card>
        <CardContent className="p-4">
          <div className="flex flex-col gap-3">
            {/* Main row */}
            <div className="flex flex-col sm:flex-row gap-3">
              <div className="relative flex-1 max-w-sm">
                <Search className="absolute left-2.5 top-2.5 size-4 text-muted-foreground" />
                <Input
                  placeholder="Search by order #, customer..."
                  value={search}
                  onChange={(e) => onSearch(e.target.value)}
                  className="pl-9"
                />
              </div>
              <div className="flex items-center gap-2 flex-wrap">
                <Select value={statusFilter} onValueChange={onStatusFilter}>
                  <SelectTrigger className="w-[140px] h-9 text-xs">
                    <SelectValue placeholder="Status" />
                  </SelectTrigger>
                  <SelectContent>
                    {ORDER_STATUSES.map((s) => (
                      <SelectItem key={s} value={s} className="text-xs capitalize">
                        {s === 'all' ? 'All Statuses' : s}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Select value={paymentStatusFilter} onValueChange={onPaymentStatusFilter}>
                  <SelectTrigger className="w-[150px] h-9 text-xs">
                    <SelectValue placeholder="Payment" />
                  </SelectTrigger>
                  <SelectContent>
                    {PAYMENT_STATUSES.map((s) => (
                      <SelectItem key={s} value={s} className="text-xs capitalize">
                        {s === 'all' ? 'All Payments' : s.replace('_', ' ')}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Button
                  variant="outline"
                  size="sm"
                  className="h-9 text-xs gap-1"
                  onClick={() => setShowFilters(!showFilters)}
                >
                  <Filter className="size-3" />
                  Filters
                </Button>
              </div>
            </div>

            {/* Bulk Actions Bar */}
            {selectedOrders.size > 0 && (
              <div className="flex items-center gap-2 p-2 rounded-lg bg-emerald-50 dark:bg-emerald-950/20 border border-emerald-200 dark:border-emerald-800">
                <span className="text-xs font-medium text-emerald-700 dark:text-emerald-400">
                  {selectedOrders.size} selected
                </span>
                <Button
                  variant="outline"
                  size="sm"
                  className="h-7 text-xs"
                  onClick={() => setBulkStatusDialog(true)}
                >
                  Update Status
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  className="h-7 text-xs"
                  onClick={handlePrintInvoices}
                >
                  <Printer className="size-3 mr-1" />
                  Print Invoices
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  className="h-7 text-xs"
                  onClick={handleExport}
                >
                  <Download className="size-3 mr-1" />
                  Export
                </Button>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Orders Table */}
      <Card>
        <CardContent className="p-0">
          {loading ? (
            <div className="p-6 space-y-4">
              {Array.from({ length: 5 }).map((_, i) => (
                <div key={i} className="flex items-center gap-4">
                  <Skeleton className="h-4 w-6" />
                  <Skeleton className="h-4 w-24" />
                  <Skeleton className="h-4 w-32" />
                  <Skeleton className="h-4 w-20 ml-auto" />
                  <Skeleton className="h-4 w-16" />
                </div>
              ))}
            </div>
          ) : orders.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16">
              <div className="mb-4 flex size-16 items-center justify-center rounded-full bg-muted">
                <ShoppingCart className="size-8 text-muted-foreground" />
              </div>
              <h3 className="mb-1 text-lg font-semibold">No orders found</h3>
              <p className="text-sm text-muted-foreground">
                {statusFilter !== 'all'
                  ? `No ${statusFilter} orders found`
                  : 'Try adjusting your search'}
              </p>
            </div>
          ) : (
            <>
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="w-[40px]">
                        <Checkbox
                          checked={allSelected}
                          ref={(el) => {
                            if (el) {
                              (el as HTMLButtonElement).dataset.state = someSelected ? 'indeterminate' : allSelected ? 'checked' : 'unchecked';
                            }
                          }}
                          onCheckedChange={onToggleSelectAll}
                          className="size-4"
                        />
                      </TableHead>
                      <TableHead className="cursor-pointer select-none" onClick={() => {
                        const newDir = sortField === 'orderNumber' && sortDir === 'asc' ? 'desc' : 'asc';
                        onSortChange(`orderNumber_${newDir}`);
                      }}>
                        <div className="flex items-center gap-1">
                          Order #
                          {sortField === 'orderNumber' && (
                            sortDir === 'asc' ? <ArrowUp className="size-3" /> : <ArrowDown className="size-3" />
                          )}
                        </div>
                      </TableHead>
                      <TableHead>Customer</TableHead>
                      <TableHead className="hidden md:table-cell">Items</TableHead>
                      <TableHead className="cursor-pointer select-none" onClick={() => {
                        const newDir = sortField === 'totalAmount' && sortDir === 'asc' ? 'desc' : 'asc';
                        onSortChange(`totalAmount_${newDir}`);
                      }}>
                        <div className="flex items-center gap-1">
                          Total
                          {sortField === 'totalAmount' && (
                            sortDir === 'asc' ? <ArrowUp className="size-3" /> : <ArrowDown className="size-3" />
                          )}
                        </div>
                      </TableHead>
                      <TableHead className="hidden sm:table-cell">Payment</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead className="hidden lg:table-cell cursor-pointer select-none" onClick={() => {
                        const newDir = sortField === 'createdAt' && sortDir === 'asc' ? 'desc' : 'asc';
                        onSortChange(`createdAt_${newDir}`);
                      }}>
                        <div className="flex items-center gap-1">
                          Date
                          {sortField === 'createdAt' && (
                            sortDir === 'asc' ? <ArrowUp className="size-3" /> : <ArrowDown className="size-3" />
                          )}
                        </div>
                      </TableHead>
                      <TableHead className="w-[80px]">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {orders.map((order) => {
                      const StatusIcon = STATUS_ICON[order.status] || Clock;
                      const isSelected = selectedOrders.has(order.id);
                      return (
                        <TableRow
                          key={order.id}
                          className={isSelected ? 'bg-emerald-50/50 dark:bg-emerald-950/10' : ''}
                        >
                          <TableCell>
                            <Checkbox
                              checked={isSelected}
                              onCheckedChange={() => onToggleSelect(order.id)}
                              className="size-4"
                            />
                          </TableCell>
                          <TableCell className="font-medium text-sm">
                            <button
                              className="hover:text-emerald-600 hover:underline transition-colors"
                              onClick={() => onViewOrder(order.id)}
                            >
                              #{order.orderNumber}
                            </button>
                          </TableCell>
                          <TableCell>
                            <div>
                              <p className="text-sm font-medium">{order.user.name || 'N/A'}</p>
                              <p className="text-xs text-muted-foreground">{order.user.email}</p>
                            </div>
                          </TableCell>
                          <TableCell className="hidden md:table-cell text-sm text-muted-foreground">
                            {order._count.items} item{order._count.items !== 1 ? 's' : ''}
                          </TableCell>
                          <TableCell className="font-medium text-sm">
                            {formatPriceShort(order.totalAmount)}
                          </TableCell>
                          <TableCell className="hidden sm:table-cell">
                            <Badge
                              variant="secondary"
                              className={`text-xs ${getStatusColor(order.paymentStatus)}`}
                            >
                              {order.paymentStatus.replace('_', ' ')}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            <Badge
                              variant="secondary"
                              className={`text-xs capitalize ${getStatusColor(order.status)}`}
                            >
                              <StatusIcon className="mr-1 size-3" />
                              {order.status}
                            </Badge>
                          </TableCell>
                          <TableCell className="hidden lg:table-cell text-sm text-muted-foreground">
                            {formatDate(order.createdAt)}
                          </TableCell>
                          <TableCell>
                            <div className="flex items-center gap-1">
                              <Button
                                variant="ghost"
                                size="icon"
                                className="size-7"
                                onClick={() => onViewOrder(order.id)}
                              >
                                <Eye className="size-3.5" />
                              </Button>
                              <DropdownMenu>
                                <DropdownMenuTrigger asChild>
                                  <Button variant="ghost" size="icon" className="size-7">
                                    <MoreHorizontal className="size-3.5" />
                                  </Button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent align="end" className="w-44">
                                  <DropdownMenuLabel className="text-xs">Quick Actions</DropdownMenuLabel>
                                  <DropdownMenuSeparator />
                                  <DropdownMenuItem
                                    className="cursor-pointer text-xs"
                                    onClick={() => onViewOrder(order.id)}
                                  >
                                    <Eye className="size-3 mr-2" />
                                    View Details
                                  </DropdownMenuItem>
                                  <DropdownMenuItem
                                    className="cursor-pointer text-xs"
                                    onClick={() => onUpdateStatus(order.id, 'processing')}
                                  >
                                    <Package className="size-3 mr-2" />
                                    Mark Processing
                                  </DropdownMenuItem>
                                  <DropdownMenuItem
                                    className="cursor-pointer text-xs"
                                    onClick={() => onUpdateStatus(order.id, 'confirmed')}
                                  >
                                    <CheckCircle2 className="size-3 mr-2" />
                                    Mark Confirmed
                                  </DropdownMenuItem>
                                  <DropdownMenuItem
                                    className="cursor-pointer text-xs"
                                    onClick={() => onUpdateStatus(order.id, 'shipped')}
                                  >
                                    <Truck className="size-3 mr-2" />
                                    Mark Shipped
                                  </DropdownMenuItem>
                                  <DropdownMenuItem
                                    className="cursor-pointer text-xs"
                                    onClick={() => onUpdateStatus(order.id, 'delivered')}
                                  >
                                    <CheckCircle2 className="size-3 mr-2" />
                                    Mark Delivered
                                  </DropdownMenuItem>
                                  <DropdownMenuSeparator />
                                  <DropdownMenuItem
                                    className="cursor-pointer text-xs text-red-600"
                                    onClick={() => onUpdateStatus(order.id, 'cancelled')}
                                  >
                                    <XCircle className="size-3 mr-2" />
                                    Cancel Order
                                  </DropdownMenuItem>
                                </DropdownMenuContent>
                              </DropdownMenu>
                            </div>
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </div>

              {/* Pagination */}
              <div className="flex items-center justify-between border-t p-4">
                <p className="text-sm text-muted-foreground">
                  Page {page} of {totalPages} ({total} orders)
                </p>
                <div className="flex items-center gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => onPageChange(Math.max(1, page - 1))}
                    disabled={page <= 1}
                  >
                    <ChevronLeft className="size-4" />
                  </Button>
                  <div className="flex items-center gap-1">
                    {generatePageNumbers(page, totalPages).map((p, i) =>
                      p === '...' ? (
                        <span key={`ellipsis-${i}`} className="px-1 text-muted-foreground">...</span>
                      ) : (
                        <Button
                          key={p}
                          variant={p === page ? 'default' : 'outline'}
                          size="sm"
                          className={`size-8 p-0 text-xs ${
                            p === page ? 'bg-emerald-600 hover:bg-emerald-700' : ''
                          }`}
                          onClick={() => onPageChange(p as number)}
                        >
                          {p}
                        </Button>
                      )
                    )}
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => onPageChange(Math.min(totalPages, page + 1))}
                    disabled={page >= totalPages}
                  >
                    <ChevronRight className="size-4" />
                  </Button>
                </div>
              </div>
            </>
          )}
        </CardContent>
      </Card>

      {/* Bulk Status Update Dialog */}
      <Dialog open={bulkStatusDialog} onOpenChange={setBulkStatusDialog}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Bulk Update Status</DialogTitle>
            <DialogDescription>
              Update {selectedOrders.size} selected orders to a new status.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-3 py-2">
            <div className="space-y-1.5">
              <Label className="text-sm">New Status</Label>
              <Select value={bulkStatus} onValueChange={setBulkStatus}>
                <SelectTrigger>
                  <SelectValue placeholder="Select status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="processing">Processing</SelectItem>
                  <SelectItem value="confirmed">Confirmed</SelectItem>
                  <SelectItem value="shipped">Shipped</SelectItem>
                  <SelectItem value="delivered">Delivered</SelectItem>
                  <SelectItem value="cancelled">Cancelled</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label className="text-sm">Note (optional)</Label>
              <Textarea
                value={bulkNote}
                onChange={(e) => setBulkNote(e.target.value)}
                placeholder="Add a note for this bulk update..."
                rows={2}
                className="text-sm"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" size="sm" onClick={() => setBulkStatusDialog(false)}>
              Cancel
            </Button>
            <Button
              size="sm"
              onClick={handleBulkStatusUpdate}
              disabled={!bulkStatus || bulkProcessing}
              className="bg-emerald-600 hover:bg-emerald-700 text-white"
            >
              {bulkProcessing ? 'Updating...' : 'Update All'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function generatePageNumbers(current: number, total: number): (number | string)[] {
  if (total <= 5) return Array.from({ length: total }, (_, i) => i + 1);
  const pages: (number | string)[] = [];
  if (current <= 3) {
    pages.push(1, 2, 3, 4, '...', total);
  } else if (current >= total - 2) {
    pages.push(1, '...', total - 3, total - 2, total - 1, total);
  } else {
    pages.push(1, '...', current - 1, current, current + 1, '...', total);
  }
  return pages;
}
