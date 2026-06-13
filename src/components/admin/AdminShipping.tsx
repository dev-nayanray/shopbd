'use client';

import React, { useEffect, useState } from 'react';
import {
  Truck,
  Search,
  MapPin,
  Package,
  CheckCircle2,
  Clock,
  ChevronLeft,
  ChevronRight,
  Eye,
  RefreshCw,
  Navigation,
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
} from '@/components/ui/dialog';
import { Separator } from '@/components/ui/separator';
import { Skeleton } from '@/components/ui/skeleton';
import { formatPriceShort, formatDateTime, formatDate, getStatusColor } from '@/lib/utils-ecommerce';
import { toast } from 'sonner';
import type { Order } from '@/types';

interface TrackingUpdate {
  status: string;
  location?: string | null;
  description?: string | null;
  trackedAt: string;
}

export function AdminShipping() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [trackingNumber, setTrackingNumber] = useState('');
  const [trackingResult, setTrackingResult] = useState<any>(null);
  const [trackingLoading, setTrackingLoading] = useState(false);
  const [detailOpen, setDetailOpen] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const limit = 10;

  useEffect(() => {
    fetchOrders();
  }, [page]);

  async function fetchOrders() {
    setLoading(true);
    try {
      const res = await fetch(`/api/admin/orders?page=${page}&limit=${limit}`);
      if (res.ok) {
        const json = await res.json();
        setOrders(json.orders || json.data || []);
        setTotal(json.pagination?.total || 0);
      }
    } catch (error) {
      console.error('Failed to fetch orders:', error);
    } finally {
      setLoading(false);
    }
  }

  async function handleTrack() {
    if (!trackingNumber.trim()) {
      toast.error('Please enter a tracking number');
      return;
    }
    setTrackingLoading(true);
    setTrackingResult(null);
    try {
      const res = await fetch(`/api/shipping/track/${encodeURIComponent(trackingNumber.trim())}`);
      if (res.ok) {
        const json = await res.json();
        setTrackingResult(json.data || json);
      } else {
        toast.error('Shipment not found');
      }
    } catch {
      toast.error('Failed to track shipment');
    } finally {
      setTrackingLoading(false);
    }
  }

  function getShippingStatusIcon(status: string) {
    switch (status) {
      case 'delivered':
        return <CheckCircle2 className="size-4 text-emerald-500" />;
      case 'shipped':
      case 'in_transit':
        return <Truck className="size-4 text-blue-500" />;
      case 'picked_up':
        return <Package className="size-4 text-amber-500" />;
      default:
        return <Clock className="size-4 text-gray-500" />;
    }
  }

  const shippedOrders = orders.filter((o) => o.status === 'shipped' || o.status === 'delivered');
  const totalPages = Math.ceil(total / limit);

  return (
    <div className="p-4 lg:p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Shipping</h1>
        <p className="text-muted-foreground">Manage shipments and track deliveries</p>
      </div>

      {/* Stats */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card className="relative overflow-hidden">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Total Orders</p>
                <p className="text-2xl font-bold">{total}</p>
              </div>
              <div className="flex size-12 items-center justify-center rounded-xl bg-emerald-50 dark:bg-emerald-950/30">
                <Package className="size-6 text-emerald-600" />
              </div>
            </div>
          </CardContent>
          <div className="absolute bottom-0 left-0 h-1 w-full bg-gradient-to-r from-emerald-500 to-emerald-600" />
        </Card>
        <Card className="relative overflow-hidden">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Shipped</p>
                <p className="text-2xl font-bold text-blue-600">{orders.filter((o) => o.status === 'shipped').length}</p>
              </div>
              <div className="flex size-12 items-center justify-center rounded-xl bg-blue-50 dark:bg-blue-950/30">
                <Truck className="size-6 text-blue-600" />
              </div>
            </div>
          </CardContent>
          <div className="absolute bottom-0 left-0 h-1 w-full bg-gradient-to-r from-blue-500 to-blue-600" />
        </Card>
        <Card className="relative overflow-hidden">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Delivered</p>
                <p className="text-2xl font-bold text-emerald-600">{orders.filter((o) => o.status === 'delivered').length}</p>
              </div>
              <div className="flex size-12 items-center justify-center rounded-xl bg-emerald-50 dark:bg-emerald-950/30">
                <CheckCircle2 className="size-6 text-emerald-600" />
              </div>
            </div>
          </CardContent>
          <div className="absolute bottom-0 left-0 h-1 w-full bg-gradient-to-r from-emerald-500 to-emerald-600" />
        </Card>
        <Card className="relative overflow-hidden">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Pending</p>
                <p className="text-2xl font-bold text-amber-600">{orders.filter((o) => o.status === 'pending' || o.status === 'processing').length}</p>
              </div>
              <div className="flex size-12 items-center justify-center rounded-xl bg-amber-50 dark:bg-amber-950/30">
                <Clock className="size-6 text-amber-600" />
              </div>
            </div>
          </CardContent>
          <div className="absolute bottom-0 left-0 h-1 w-full bg-gradient-to-r from-amber-500 to-amber-600" />
        </Card>
      </div>

      {/* Track Shipment */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <Navigation className="size-5 text-emerald-600" />
            Track Shipment
          </CardTitle>
          <CardDescription>Enter a tracking number to get real-time status</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex gap-2">
            <div className="relative flex-1">
              <Search className="absolute left-2.5 top-2.5 size-4 text-muted-foreground" />
              <Input
                placeholder="Enter tracking number..."
                value={trackingNumber}
                onChange={(e) => setTrackingNumber(e.target.value)}
                className="pl-9"
                onKeyDown={(e) => e.key === 'Enter' && handleTrack()}
              />
            </div>
            <Button className="bg-emerald-600 hover:bg-emerald-700" onClick={handleTrack} disabled={trackingLoading}>
              {trackingLoading ? 'Tracking...' : 'Track'}
            </Button>
          </div>
          {trackingResult && (
            <div className="mt-4 rounded-lg border p-4 space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium">Tracking: {trackingResult.trackingNumber || trackingNumber}</p>
                  <Badge variant="secondary" className={`text-xs capitalize ${getStatusColor(trackingResult.status || 'pending')}`}>
                    {trackingResult.status || 'pending'}
                  </Badge>
                </div>
                <div className="text-right text-sm text-muted-foreground">
                  <p>Provider: {trackingResult.provider || 'N/A'}</p>
                  {trackingResult.estimatedDelivery && (
                    <p>ETA: {formatDate(trackingResult.estimatedDelivery)}</p>
                  )}
                </div>
              </div>
              {trackingResult.trackingUpdates && trackingResult.trackingUpdates.length > 0 && (
                <>
                  <Separator />
                  <div className="space-y-3">
                    {trackingResult.trackingUpdates.map((update: TrackingUpdate, index: number) => (
                      <div key={index} className="flex gap-3">
                        <div className="flex flex-col items-center">
                          {getShippingStatusIcon(update.status)}
                          {index < trackingResult.trackingUpdates.length - 1 && (
                            <div className="w-px h-full bg-border mt-1" />
                          )}
                        </div>
                        <div className="pb-3">
                          <p className="text-sm font-medium capitalize">{update.status?.replace(/_/g, ' ')}</p>
                          {update.description && (
                            <p className="text-xs text-muted-foreground">{update.description}</p>
                          )}
                          <p className="text-xs text-muted-foreground mt-0.5">
                            {update.location && <span>{update.location} • </span>}
                            {formatDateTime(update.trackedAt)}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </>
              )}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Orders with Shipping */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Recent Orders</CardTitle>
          <CardDescription>Orders with shipping information</CardDescription>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Order</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Tracking</TableHead>
                <TableHead>Shipping Method</TableHead>
                <TableHead>Amount</TableHead>
                <TableHead>Date</TableHead>
                <TableHead className="w-[50px]"></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                Array.from({ length: 5 }).map((_, i) => (
                  <TableRow key={i}>
                    {Array.from({ length: 7 }).map((_, j) => (
                      <TableCell key={j}><Skeleton className="h-5 w-full" /></TableCell>
                    ))}
                  </TableRow>
                ))
              ) : orders.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">
                    No orders found
                  </TableCell>
                </TableRow>
              ) : (
                orders.map((order) => (
                  <TableRow key={order.id}>
                    <TableCell className="font-medium text-sm">#{order.orderNumber}</TableCell>
                    <TableCell>
                      <Badge variant="secondary" className={`text-xs capitalize ${getStatusColor(order.status)}`}>
                        {order.status}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-sm font-mono">
                      {order.trackingNumber || (
                        <span className="text-muted-foreground">No tracking</span>
                      )}
                    </TableCell>
                    <TableCell className="text-sm">{order.shippingMethod || '—'}</TableCell>
                    <TableCell className="text-sm font-medium">{formatPriceShort(order.totalAmount)}</TableCell>
                    <TableCell className="text-sm text-muted-foreground">{formatDate(order.createdAt)}</TableCell>
                    <TableCell>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="size-8"
                        onClick={() => { setSelectedOrder(order); setDetailOpen(true); }}
                      >
                        <Eye className="size-4" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>

        {totalPages > 1 && (
          <div className="flex items-center justify-between px-4 py-3 border-t">
            <p className="text-sm text-muted-foreground">
              Showing {(page - 1) * limit + 1} to {Math.min(page * limit, total)} of {total}
            </p>
            <div className="flex items-center gap-2">
              <Button variant="outline" size="icon" className="size-8" disabled={page <= 1} onClick={() => setPage(page - 1)}>
                <ChevronLeft className="size-4" />
              </Button>
              <span className="text-sm font-medium">{page} / {totalPages}</span>
              <Button variant="outline" size="icon" className="size-8" disabled={page >= totalPages} onClick={() => setPage(page + 1)}>
                <ChevronRight className="size-4" />
              </Button>
            </div>
          </div>
        )}
      </Card>

      {/* Order Detail Dialog */}
      <Dialog open={detailOpen} onOpenChange={setDetailOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Order #{selectedOrder?.orderNumber}</DialogTitle>
            <DialogDescription>Shipping details</DialogDescription>
          </DialogHeader>
          {selectedOrder && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <Badge variant="secondary" className={`text-xs capitalize ${getStatusColor(selectedOrder.status)}`}>
                  {selectedOrder.status}
                </Badge>
                <p className="text-lg font-bold">{formatPriceShort(selectedOrder.totalAmount)}</p>
              </div>
              <Separator />
              <div className="grid grid-cols-2 gap-3 text-sm">
                <div><span className="text-muted-foreground">Tracking:</span></div>
                <div className="font-mono">{selectedOrder.trackingNumber || 'Not assigned'}</div>
                <div><span className="text-muted-foreground">Shipping:</span></div>
                <div>{selectedOrder.shippingMethod || '—'}</div>
                <div><span className="text-muted-foreground">Payment:</span></div>
                <div className="capitalize">{selectedOrder.paymentMethod || '—'}</div>
              </div>
              {selectedOrder.shippingAddress && (
                <>
                  <Separator />
                  <div>
                    <p className="text-sm font-medium mb-1">Shipping Address</p>
                    <div className="text-sm text-muted-foreground">
                      {typeof selectedOrder.shippingAddress === 'object' ? (
                        <>
                          <p>{(selectedOrder.shippingAddress as any).street || ''}</p>
                          <p>{(selectedOrder.shippingAddress as any).city || ''}, {(selectedOrder.shippingAddress as any).state || ''}</p>
                        </>
                      ) : 'Address data'}
                    </div>
                  </div>
                </>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
