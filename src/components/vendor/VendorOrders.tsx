'use client';

import {
  Search,
  ChevronLeft,
  ChevronRight,
  ShoppingCart,
  Eye,
  Package,
  Truck,
  CheckCircle,
  XCircle,
  Clock,
  Filter,
} from 'lucide-react';
import React, { useEffect, useState, useCallback } from 'react';
import { toast } from 'sonner';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Separator } from '@/components/ui/separator';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { formatPriceShort, formatDate, formatDateTime, getStatusColor, getProductImage } from '@/lib/utils-ecommerce';
import { useAuthStore } from '@/stores/auth-store';
import type { Order, OrderItem } from '@/types';

const ORDER_STATUSES = ['all', 'pending', 'processing', 'confirmed', 'shipped', 'delivered', 'completed', 'cancelled'];

interface VendorOrder {
  id: string;
  orderNumber: string;
  userId: string;
  status: string;
  subtotal: number;
  discountAmount: number;
  shippingCost: number;
  taxAmount: number;
  totalAmount: number;
  currency: string;
  paymentMethod: string | null;
  paymentStatus: string;
  trackingNumber: string | null;
  createdAt: string;
  updatedAt: string;
  user: { id: string; name: string | null; email: string; avatar: string | null };
  items: Array<{
    id: string;
    productId: string;
    productName: string;
    productSku: string;
    productImage: string | null;
    quantity: number;
    unitPrice: number;
    totalPrice: number;
    vendorId: string | null;
  }>;
}

export function VendorOrders() {
  const [orders, setOrders] = useState<VendorOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('all');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [selectedOrder, setSelectedOrder] = useState<VendorOrder | null>(null);
  const [detailOpen, setDetailOpen] = useState(false);
  const limit = 10;
  const { user } = useAuthStore();
  const vendorId = user?.vendorProfile?.id;

  const fetchOrders = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        page: page.toString(),
        limit: limit.toString(),
      });
      if (statusFilter !== 'all') params.set('status', statusFilter);

      // Use admin orders endpoint and filter client-side for vendor's products
      const res = await fetch(`/api/admin/orders?${params}`);
      if (res.ok) {
        const data = await res.json();
        // Filter orders that contain this vendor's products
        const vendorOrders = (data.orders || []).filter((order: VendorOrder) =>
          order.items?.some((item) => item.vendorId === vendorId)
        );
        setOrders(vendorOrders);
        setTotal(vendorOrders.length);
        setTotalPages(Math.max(1, Math.ceil(vendorOrders.length / limit)));
      }
    } catch (error) {
      console.error('Failed to fetch orders:', error);
      toast.error('Failed to load orders');
    } finally {
      setLoading(false);
    }
  }, [vendorId, page, statusFilter]);

  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

  const handleStatusFilter = (value: string) => {
    setStatusFilter(value);
    setPage(1);
  };

  const handleUpdateStatus = async (orderId: string, newStatus: string) => {
    try {
      const res = await fetch(`/api/orders/${orderId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus }),
      });
      if (res.ok) {
        toast.success(`Order status updated to ${newStatus}`);
        fetchOrders();
        if (selectedOrder?.id === orderId) {
          setSelectedOrder({ ...selectedOrder, status: newStatus });
        }
      } else {
        toast.error('Failed to update order status');
      }
    } catch {
      toast.error('Failed to update order status');
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'pending': return <Clock className="size-4 text-yellow-500" />;
      case 'processing': return <Package className="size-4 text-blue-500" />;
      case 'confirmed': return <CheckCircle className="size-4 text-indigo-500" />;
      case 'shipped': return <Truck className="size-4 text-purple-500" />;
      case 'delivered':
      case 'completed': return <CheckCircle className="size-4 text-green-500" />;
      case 'cancelled': return <XCircle className="size-4 text-red-500" />;
      default: return <Clock className="size-4 text-gray-500" />;
    }
  };

  const getNextStatuses = (currentStatus: string): string[] => {
    switch (currentStatus) {
      case 'pending': return ['processing', 'confirmed', 'cancelled'];
      case 'processing': return ['confirmed', 'shipped', 'cancelled'];
      case 'confirmed': return ['shipped', 'cancelled'];
      case 'shipped': return ['delivered'];
      case 'delivered': return ['completed'];
      default: return [];
    }
  };

  return (
    <div className="p-4 lg:p-6 space-y-6">
      {/* Page Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Orders</h1>
          <p className="text-muted-foreground">
            Manage and track orders for your products. {total} orders total.
          </p>
        </div>
      </div>

      {/* Order Status Summary */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
        {ORDER_STATUSES.filter(s => s !== 'all').map((status) => {
          const count = orders.filter(o => o.status === status).length;
          return (
            <Card
              key={status}
              className={`cursor-pointer transition-all hover:shadow-md ${
                statusFilter === status ? 'ring-2 ring-amber-500' : ''
              }`}
              onClick={() => handleStatusFilter(statusFilter === status ? 'all' : status)}
            >
              <CardContent className="p-3 text-center">
                <div className="flex items-center justify-center mb-1">
                  {getStatusIcon(status)}
                </div>
                <p className="text-lg font-bold">{count}</p>
                <p className="text-xs capitalize text-muted-foreground">{status}</p>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="p-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <Select value={statusFilter} onValueChange={handleStatusFilter}>
              <SelectTrigger className="w-full sm:w-[180px]">
                <SelectValue placeholder="Filter by Status" />
              </SelectTrigger>
              <SelectContent>
                {ORDER_STATUSES.map((status) => (
                  <SelectItem key={status} value={status}>
                    {status === 'all' ? 'All Statuses' : status.charAt(0).toUpperCase() + status.slice(1)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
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
                  <Skeleton className="h-4 w-24" />
                  <Skeleton className="h-4 w-32" />
                  <Skeleton className="h-4 w-20 ml-auto" />
                </div>
              ))}
            </div>
          ) : orders.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16">
              <div className="mb-4 flex size-16 items-center justify-center rounded-full bg-amber-50 dark:bg-amber-950/30">
                <ShoppingCart className="size-8 text-amber-600" />
              </div>
              <h3 className="mb-1 text-lg font-semibold">No orders found</h3>
              <p className="text-sm text-muted-foreground">
                {statusFilter !== 'all' ? 'Try changing the status filter' : 'Orders will appear here when customers purchase your products'}
              </p>
            </div>
          ) : (
            <>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Order</TableHead>
                    <TableHead>Customer</TableHead>
                    <TableHead className="hidden sm:table-cell">Items</TableHead>
                    <TableHead>Total</TableHead>
                    <TableHead>Payment</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="hidden md:table-cell">Date</TableHead>
                    <TableHead className="w-[80px]">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {orders.map((order) => (
                    <TableRow key={order.id}>
                      <TableCell className="font-medium text-sm">
                        #{order.orderNumber}
                      </TableCell>
                      <TableCell className="text-sm">
                        <div className="flex items-center gap-2">
                          <Avatar className="size-6">
                            <AvatarFallback className="text-[10px] bg-amber-100 dark:bg-amber-950/30 text-amber-700">
                              {order.user?.name?.charAt(0) || 'C'}
                            </AvatarFallback>
                          </Avatar>
                          <span>{order.user?.name || order.user?.email || 'Customer'}</span>
                        </div>
                      </TableCell>
                      <TableCell className="hidden sm:table-cell text-sm text-muted-foreground">
                        {order.items?.length || 0} item{(order.items?.length || 0) !== 1 ? 's' : ''}
                      </TableCell>
                      <TableCell className="font-medium text-sm">
                        {formatPriceShort(order.totalAmount)}
                      </TableCell>
                      <TableCell>
                        <Badge
                          variant="secondary"
                          className={`text-xs ${getStatusColor(order.paymentStatus)}`}
                        >
                          {order.paymentStatus}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Badge
                          variant="secondary"
                          className={`text-xs capitalize ${getStatusColor(order.status)}`}
                        >
                          {order.status}
                        </Badge>
                      </TableCell>
                      <TableCell className="hidden md:table-cell text-sm text-muted-foreground">
                        {formatDate(order.createdAt)}
                      </TableCell>
                      <TableCell>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="text-amber-600 hover:text-amber-700"
                          onClick={() => {
                            setSelectedOrder(order);
                            setDetailOpen(true);
                          }}
                        >
                          <Eye className="size-4" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>

              {/* Pagination */}
              <div className="flex items-center justify-between border-t p-4">
                <p className="text-sm text-muted-foreground">
                  Page {page} of {totalPages} ({total} orders)
                </p>
                <div className="flex items-center gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                    disabled={page <= 1}
                  >
                    <ChevronLeft className="size-4" />
                    Previous
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                    disabled={page >= totalPages}
                  >
                    Next
                    <ChevronRight className="size-4" />
                  </Button>
                </div>
              </div>
            </>
          )}
        </CardContent>
      </Card>

      {/* Order Detail Dialog */}
      <Dialog open={detailOpen} onOpenChange={setDetailOpen}>
        <DialogContent className="max-w-2xl max-h-[85vh] overflow-y-auto">
          {selectedOrder && (
            <>
              <DialogHeader>
                <DialogTitle className="flex items-center gap-2">
                  Order #{selectedOrder.orderNumber}
                  <Badge
                    variant="secondary"
                    className={`text-xs capitalize ${getStatusColor(selectedOrder.status)}`}
                  >
                    {selectedOrder.status}
                  </Badge>
                </DialogTitle>
                <DialogDescription>
                  Placed on {formatDateTime(selectedOrder.createdAt)}
                </DialogDescription>
              </DialogHeader>

              <div className="space-y-6">
                {/* Customer Info */}
                <div>
                  <h4 className="text-sm font-semibold mb-2">Customer</h4>
                  <div className="flex items-center gap-3 p-3 rounded-lg bg-muted/50">
                    <Avatar className="size-8">
                      <AvatarFallback className="text-xs bg-amber-100 dark:bg-amber-950/30 text-amber-700">
                        {selectedOrder.user?.name?.charAt(0) || 'C'}
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <p className="text-sm font-medium">{selectedOrder.user?.name || 'Customer'}</p>
                      <p className="text-xs text-muted-foreground">{selectedOrder.user?.email}</p>
                    </div>
                  </div>
                </div>

                {/* Order Items */}
                <div>
                  <h4 className="text-sm font-semibold mb-2">Items</h4>
                  <div className="space-y-3">
                    {selectedOrder.items?.map((item) => (
                      <div key={item.id} className="flex items-center gap-3 p-2 rounded-lg border">
                        <Avatar className="size-10 rounded-lg">
                          <AvatarImage src={getProductImage(item.productImage)} alt={item.productName} />
                          <AvatarFallback className="rounded-lg bg-muted">
                            <Package className="size-4 text-muted-foreground" />
                          </AvatarFallback>
                        </Avatar>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium line-clamp-1">{item.productName}</p>
                          <p className="text-xs text-muted-foreground">SKU: {item.productSku}</p>
                        </div>
                        <div className="text-right">
                          <p className="text-sm font-medium">{formatPriceShort(item.unitPrice)}</p>
                          <p className="text-xs text-muted-foreground">Qty: {item.quantity}</p>
                        </div>
                        <div className="text-right font-medium text-sm">
                          {formatPriceShort(item.totalPrice)}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Order Summary */}
                <div className="rounded-lg border p-4 space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Subtotal</span>
                    <span>{formatPriceShort(selectedOrder.subtotal)}</span>
                  </div>
                  {selectedOrder.discountAmount > 0 && (
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Discount</span>
                      <span className="text-emerald-600">-{formatPriceShort(selectedOrder.discountAmount)}</span>
                    </div>
                  )}
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Shipping</span>
                    <span>{selectedOrder.shippingCost > 0 ? formatPriceShort(selectedOrder.shippingCost) : 'Free'}</span>
                  </div>
                  <Separator />
                  <div className="flex justify-between font-semibold">
                    <span>Total</span>
                    <span>{formatPriceShort(selectedOrder.totalAmount)}</span>
                  </div>
                </div>

                {/* Payment & Tracking */}
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <h4 className="text-sm font-semibold mb-1">Payment</h4>
                    <p className="text-sm text-muted-foreground capitalize">{selectedOrder.paymentMethod || 'N/A'}</p>
                    <Badge
                      variant="secondary"
                      className={`text-xs mt-1 ${getStatusColor(selectedOrder.paymentStatus)}`}
                    >
                      {selectedOrder.paymentStatus}
                    </Badge>
                  </div>
                  <div>
                    <h4 className="text-sm font-semibold mb-1">Tracking</h4>
                    <p className="text-sm text-muted-foreground">
                      {selectedOrder.trackingNumber || 'No tracking number'}
                    </p>
                  </div>
                </div>

                {/* Update Status */}
                {getNextStatuses(selectedOrder.status).length > 0 && (
                  <div>
                    <h4 className="text-sm font-semibold mb-2">Update Status</h4>
                    <div className="flex flex-wrap gap-2">
                      {getNextStatuses(selectedOrder.status).map((nextStatus) => (
                        <Button
                          key={nextStatus}
                          variant={nextStatus === 'cancelled' ? 'destructive' : 'outline'}
                          size="sm"
                          onClick={() => handleUpdateStatus(selectedOrder.id, nextStatus)}
                        >
                          {getStatusIcon(nextStatus)}
                          <span className="ml-1.5 capitalize">{nextStatus}</span>
                        </Button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}

export default VendorOrders;
