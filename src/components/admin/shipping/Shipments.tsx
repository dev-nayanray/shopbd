'use client';

import {
  Plus,
  Search,
  Eye,
  Truck,
  Printer,
  MoreHorizontal,
  ChevronLeft,
  ChevronRight,
  Package,
  Filter,
} from 'lucide-react';
import React, { useEffect, useState } from 'react';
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
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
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
import { Textarea } from '@/components/ui/textarea';
import { formatPriceShort, formatDate, formatDateTime, getStatusColor } from '@/lib/utils-ecommerce';
import { SHIPMENT_STATUS_COLORS } from './types';
import type { Shipment, TrackingUpdate } from './types';

function getShipmentStatusColor(status: string): string {
  return SHIPMENT_STATUS_COLORS[status as keyof typeof SHIPMENT_STATUS_COLORS] || getStatusColor(status);
}

function getShipmentStatusIcon(status: string) {
  switch (status) {
    case 'delivered':
      return <Package className="size-4 text-emerald-500" />;
    case 'in_transit':
    case 'out_for_delivery':
      return <Truck className="size-4 text-blue-500" />;
    case 'picked_up':
      return <Package className="size-4 text-amber-500" />;
    case 'failed':
    case 'returned':
      return <Package className="size-4 text-red-500" />;
    default:
      return <Package className="size-4 text-gray-500" />;
  }
}

export function Shipments() {
  const [shipments, setShipments] = useState<Shipment[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [createOpen, setCreateOpen] = useState(false);
  const [detailOpen, setDetailOpen] = useState(false);
  const [selectedShipment, setSelectedShipment] = useState<Shipment | null>(null);
  const limit = 10;

  // Create form state
  const [formOrderId, setFormOrderId] = useState('');
  const [formCourier, setFormCourier] = useState('');
  const [formAddress, setFormAddress] = useState('');
  const [formWeight, setFormWeight] = useState('');
  const [formDimensions, setFormDimensions] = useState('');
  const [creating, setCreating] = useState(false);

  useEffect(() => {
    fetchShipments();
  }, [page, statusFilter]); // eslint-disable-line react-hooks/exhaustive-deps

  async function fetchShipments() {
    setLoading(true);
    try {
      const params = new URLSearchParams({ page: String(page), limit: String(limit) });
      if (statusFilter !== 'all') params.set('status', statusFilter);
      if (search) params.set('search', search);

      const res = await fetch(`/api/shipping/shipments?${params}`);
      if (res.ok) {
        const json = await res.json();
        setShipments(json.data || json.shipments || []);
        setTotal(json.pagination?.total || json.total || 0);
      } else {
        // Fallback: use order data for shipments
        const orderRes = await fetch(`/api/admin/orders?page=${page}&limit=${limit}`);
        if (orderRes.ok) {
          const orderJson = await orderRes.json();
          const orders = orderJson.orders || orderJson.data || [];
          setShipments(
            orders.map((o: Record<string, unknown>) => ({
              id: o.id as string,
              orderId: o.id as string,
              provider: (o.shippingMethod as string) || null,
              trackingId: null,
              trackingNumber: (o.trackingNumber as string) || null,
              status: (o.status as string) || 'pending',
              weight: null,
              codAmount: null,
              deliveryFee: null,
              senderInfo: null,
              receiverInfo: null,
              labelUrl: null,
              estimatedDelivery: null,
              shippedAt: null,
              deliveredAt: null,
              createdAt: o.createdAt as string,
              updatedAt: o.updatedAt as string,
              order: {
                id: o.id as string,
                orderNumber: o.orderNumber as string,
                status: (o.status as string) || 'pending',
                totalAmount: (o.totalAmount as number) || 0,
                paymentMethod: (o.paymentMethod as string) || '',
                shippingAddress: (o.shippingAddress as string) || null,
              },
            }))
          );
          setTotal(orderJson.pagination?.total || 0);
        }
      }
    } catch (error) {
      console.error('Failed to fetch shipments:', error);
    } finally {
      setLoading(false);
    }
  }

  async function handleCreate() {
    if (!formOrderId || !formCourier) {
      toast.error('Order ID and courier are required');
      return;
    }
    setCreating(true);
    try {
      const res = await fetch('/api/shipping/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          orderId: formOrderId,
          provider: formCourier,
          receiverInfo: formAddress ? { address: formAddress } : undefined,
          weight: formWeight ? parseFloat(formWeight) : undefined,
          dimensions: formDimensions || undefined,
        }),
      });
      const json = await res.json();
      if (json.success) {
        toast.success('Shipment created successfully');
        setCreateOpen(false);
        resetForm();
        fetchShipments();
      } else {
        toast.error(json.error || 'Failed to create shipment');
      }
    } catch {
      toast.error('Failed to create shipment');
    } finally {
      setCreating(false);
    }
  }

  function resetForm() {
    setFormOrderId('');
    setFormCourier('');
    setFormAddress('');
    setFormWeight('');
    setFormDimensions('');
  }

  function toggleSelect(id: string) {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  function toggleSelectAll() {
    if (selectedIds.size === shipments.length) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(shipments.map((s) => s.id)));
    }
  }

  async function handleBulkShip() {
    if (selectedIds.size === 0) {
      toast.error('Select shipments to ship');
      return;
    }
    toast.success(`Shipping ${selectedIds.size} shipment(s)...`);
    setSelectedIds(new Set());
  }

  function handlePrintLabel(shipment: Shipment) {
    if (shipment.order?.id) {
      window.open(`/api/shipping/label/${shipment.order.id}`, '_blank');
    } else {
      toast.info('No order associated with this shipment');
    }
  }

  function openDetail(shipment: Shipment) {
    setSelectedShipment(shipment);
    setDetailOpen(true);
  }

  const totalPages = Math.ceil(total / limit);

  return (
    <div className="space-y-4">
      {/* Toolbar */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-1 items-center gap-2">
          <div className="relative flex-1 max-w-sm">
            <Search className="absolute left-2.5 top-2.5 size-4 text-muted-foreground" />
            <Input
              placeholder="Search tracking #, order..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9"
              onKeyDown={(e) => e.key === 'Enter' && fetchShipments()}
            />
          </div>
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-40">
              <Filter className="size-4 mr-2 text-muted-foreground" />
              <SelectValue placeholder="Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Status</SelectItem>
              <SelectItem value="pending">Pending</SelectItem>
              <SelectItem value="picked_up">Picked Up</SelectItem>
              <SelectItem value="in_transit">In Transit</SelectItem>
              <SelectItem value="out_for_delivery">Out for Delivery</SelectItem>
              <SelectItem value="delivered">Delivered</SelectItem>
              <SelectItem value="failed">Failed</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="flex items-center gap-2">
          {selectedIds.size > 0 && (
            <Button variant="outline" size="sm" onClick={handleBulkShip}>
              <Truck className="size-4 mr-1" />
              Bulk Ship ({selectedIds.size})
            </Button>
          )}
          <Button className="bg-emerald-600 hover:bg-emerald-700" size="sm" onClick={() => setCreateOpen(true)}>
            <Plus className="size-4 mr-1" />
            Create Shipment
          </Button>
        </div>
      </div>

      {/* Shipments Table */}
      <Card>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-10">
                    <Checkbox
                      checked={selectedIds.size > 0 && selectedIds.size === shipments.length}
                      onCheckedChange={toggleSelectAll}
                    />
                  </TableHead>
                  <TableHead>Tracking #</TableHead>
                  <TableHead>Order</TableHead>
                  <TableHead>Courier</TableHead>
                  <TableHead>Destination</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Weight</TableHead>
                  <TableHead>Cost</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead className="w-[60px]" />
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading ? (
                  Array.from({ length: 5 }).map((_, i) => (
                    <TableRow key={i}>
                      {Array.from({ length: 10 }).map((_, j) => (
                        <TableCell key={j}>
                          <Skeleton className="h-5 w-full" />
                        </TableCell>
                      ))}
                    </TableRow>
                  ))
                ) : shipments.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={10} className="text-center py-8 text-muted-foreground">
                      No shipments found
                    </TableCell>
                  </TableRow>
                ) : (
                  shipments.map((shipment) => {
                    const dest = shipment.order?.shippingAddress
                      ? typeof shipment.order.shippingAddress === 'string'
                        ? (() => {
                            try {
                              const addr = JSON.parse(shipment.order.shippingAddress);
                              return addr.city || addr.state || 'N/A';
                            } catch {
                              return 'N/A';
                            }
                          })()
                        : 'N/A'
                      : 'N/A';
                    return (
                      <TableRow key={shipment.id}>
                        <TableCell>
                          <Checkbox
                            checked={selectedIds.has(shipment.id)}
                            onCheckedChange={() => toggleSelect(shipment.id)}
                          />
                        </TableCell>
                        <TableCell className="font-mono text-sm">
                          {shipment.trackingNumber || (
                            <span className="text-muted-foreground">—</span>
                          )}
                        </TableCell>
                        <TableCell className="font-medium text-sm">
                          #{shipment.order?.orderNumber || shipment.orderId.slice(0, 8)}
                        </TableCell>
                        <TableCell className="text-sm capitalize">
                          {shipment.provider || '—'}
                        </TableCell>
                        <TableCell className="text-sm">{dest}</TableCell>
                        <TableCell>
                          <Badge
                            variant="secondary"
                            className={`text-xs capitalize ${getShipmentStatusColor(shipment.status)}`}
                          >
                            {shipment.status?.replace(/_/g, ' ')}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-sm">
                          {shipment.weight ? `${shipment.weight}kg` : '—'}
                        </TableCell>
                        <TableCell className="text-sm font-medium">
                          {shipment.deliveryFee ? formatPriceShort(shipment.deliveryFee) : '—'}
                        </TableCell>
                        <TableCell className="text-sm text-muted-foreground">
                          {formatDate(shipment.createdAt)}
                        </TableCell>
                        <TableCell>
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" size="icon" className="size-8">
                                <MoreHorizontal className="size-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuItem onClick={() => openDetail(shipment)}>
                                <Eye className="size-4 mr-2" /> View Details
                              </DropdownMenuItem>
                              <DropdownMenuItem onClick={() => handlePrintLabel(shipment)}>
                                <Printer className="size-4 mr-2" /> Print Label
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </TableCell>
                      </TableRow>
                    );
                  })
                )}
              </TableBody>
            </Table>
          </div>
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

      {/* Create Shipment Dialog */}
      <Dialog open={createOpen} onOpenChange={setCreateOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Create Shipment</DialogTitle>
            <DialogDescription>Create a new shipment for an order</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Order ID *</Label>
              <Input
                placeholder="Enter order ID"
                value={formOrderId}
                onChange={(e) => setFormOrderId(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label>Courier *</Label>
              <Select value={formCourier} onValueChange={setFormCourier}>
                <SelectTrigger>
                  <SelectValue placeholder="Select courier" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="pathao">Pathao</SelectItem>
                  <SelectItem value="redx">RedX</SelectItem>
                  <SelectItem value="steadfast">SteadFast</SelectItem>
                  <SelectItem value="manual">Manual</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Delivery Address</Label>
              <Textarea
                placeholder="Full delivery address..."
                value={formAddress}
                onChange={(e) => setFormAddress(e.target.value)}
                rows={2}
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <Label>Weight (kg)</Label>
                <Input
                  type="number"
                  placeholder="0.5"
                  value={formWeight}
                  onChange={(e) => setFormWeight(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label>Dimensions (cm)</Label>
                <Input
                  placeholder="LxWxH"
                  value={formDimensions}
                  onChange={(e) => setFormDimensions(e.target.value)}
                />
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setCreateOpen(false)}>Cancel</Button>
            <Button className="bg-emerald-600 hover:bg-emerald-700" onClick={handleCreate} disabled={creating}>
              {creating ? 'Creating...' : 'Create Shipment'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Shipment Detail Dialog */}
      <Dialog open={detailOpen} onOpenChange={setDetailOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Shipment Details</DialogTitle>
            <DialogDescription>
              {selectedShipment?.trackingNumber || selectedShipment?.id.slice(0, 8)}
            </DialogDescription>
          </DialogHeader>
          {selectedShipment && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <Badge
                  variant="secondary"
                  className={`text-xs capitalize ${getShipmentStatusColor(selectedShipment.status)}`}
                >
                  {selectedShipment.status?.replace(/_/g, ' ')}
                </Badge>
                {selectedShipment.deliveryFee && (
                  <p className="text-lg font-bold">{formatPriceShort(selectedShipment.deliveryFee)}</p>
                )}
              </div>
              <Separator />
              <div className="grid grid-cols-2 gap-3 text-sm">
                <div><span className="text-muted-foreground">Tracking:</span></div>
                <div className="font-mono">{selectedShipment.trackingNumber || 'Not assigned'}</div>
                <div><span className="text-muted-foreground">Courier:</span></div>
                <div className="capitalize">{selectedShipment.provider || '—'}</div>
                <div><span className="text-muted-foreground">Order:</span></div>
                <div>#{selectedShipment.order?.orderNumber || '—'}</div>
                <div><span className="text-muted-foreground">Weight:</span></div>
                <div>{selectedShipment.weight ? `${selectedShipment.weight}kg` : '—'}</div>
                <div><span className="text-muted-foreground">COD:</span></div>
                <div>{selectedShipment.codAmount ? formatPriceShort(selectedShipment.codAmount) : '—'}</div>
                <div><span className="text-muted-foreground">Created:</span></div>
                <div>{formatDateTime(selectedShipment.createdAt)}</div>
              </div>

              {/* Timeline */}
              {selectedShipment.trackingUpdates && selectedShipment.trackingUpdates.length > 0 && (
                <>
                  <Separator />
                  <div>
                    <p className="text-sm font-medium mb-3">Tracking Timeline</p>
                    <div className="space-y-3 max-h-48 overflow-y-auto">
                      {selectedShipment.trackingUpdates.map((update: TrackingUpdate, idx: number) => (
                        <div key={update.id || idx} className="flex gap-3">
                          <div className="flex flex-col items-center">
                            {getShipmentStatusIcon(update.status)}
                            {idx < (selectedShipment.trackingUpdates?.length ?? 0) - 1 && (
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
                  </div>
                </>
              )}

              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  className="flex-1"
                  onClick={() => handlePrintLabel(selectedShipment)}
                >
                  <Printer className="size-4 mr-1" /> Print Label
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}

export default Shipments;
