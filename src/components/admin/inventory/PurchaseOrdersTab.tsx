'use client';

import {
  ClipboardList,
  Plus,
  Eye,
  PackageCheck,
  ChevronLeft,
  ChevronRight,
  Send,
  XCircle,
} from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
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
import { Textarea } from '@/components/ui/textarea';
import { formatPriceShort, formatDate } from '@/lib/utils-ecommerce';
import { emptyPOForm, emptyPOItem } from './types';
import type { POFormData, POItemForm } from './types';
import type { PurchaseOrder, Product } from '@/types';

export function PurchaseOrdersTab() {
  const [orders, setOrders] = useState<PurchaseOrder[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [statusFilter, setStatusFilter] = useState('all');
  const [dialogOpen, setDialogOpen] = useState(false);
  const [detailOpen, setDetailOpen] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState<PurchaseOrder | null>(null);
  const [selectedOrderDetail, setSelectedOrderDetail] = useState<PurchaseOrder | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState<POFormData>({ ...emptyPOForm });
  const [items, setItems] = useState<POItemForm[]>([{ ...emptyPOItem }]);
  const [receiveDialogOpen, setReceiveDialogOpen] = useState(false);
  const [receiveItems, setReceiveItems] = useState<Array<{ itemId: string; quantity: string }>>([]);
  const limit = 10;

  useEffect(() => {
    fetchOrders();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, statusFilter]);

  useEffect(() => {
    fetchProducts();
  }, []);

  async function fetchOrders() {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        page: page.toString(),
        limit: limit.toString(),
        ...(statusFilter !== 'all' && { status: statusFilter }),
      });
      const res = await fetch(`/api/inventory/purchase-orders?${params}`);
      if (res.ok) {
        const json = await res.json();
        setOrders(json.data || []);
        setTotal(json.pagination?.total || 0);
      }
    } catch (error) {
      console.error('Failed to fetch purchase orders:', error);
    } finally {
      setLoading(false);
    }
  }

  async function fetchProducts() {
    try {
      const res = await fetch('/api/products?limit=100');
      if (res.ok) {
        const json = await res.json();
        setProducts(json.products || json.data || []);
      }
    } catch (error) {
      console.error('Failed to fetch products:', error);
    }
  }

  async function openDetail(order: PurchaseOrder) {
    setSelectedOrder(order);
    try {
      const res = await fetch(`/api/inventory/purchase-orders/${order.id}`);
      if (res.ok) {
        const json = await res.json();
        setSelectedOrderDetail(json.data);
      }
    } catch (error) {
      console.error('Failed to fetch PO details:', error);
    }
    setDetailOpen(true);
  }

  function addFormItem() {
    setItems([...items, { ...emptyPOItem }]);
  }

  function removeFormItem(index: number) {
    setItems(items.filter((_, i) => i !== index));
  }

  function updateFormItem(index: number, field: string, value: string) {
    const updated = [...items];
    updated[index] = { ...updated[index], [field]: value };
    setItems(updated);
  }

  async function handleSubmit() {
    if (!form.supplierName || items.length === 0 || items.some((i) => !i.productId || !i.quantity || !i.unitCost)) {
      toast.error('Please fill in all required fields');
      return;
    }
    setSubmitting(true);
    try {
      const res = await fetch('/api/inventory/purchase-orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          supplierName: form.supplierName,
          notes: form.notes,
          expectedDate: form.expectedDate || null,
          items: items.map((i) => ({
            productId: i.productId,
            quantity: parseInt(i.quantity),
            unitCost: parseFloat(i.unitCost),
          })),
        }),
      });
      if (res.ok) {
        toast.success('Purchase order created successfully');
        setDialogOpen(false);
        setForm({ ...emptyPOForm });
        setItems([{ ...emptyPOItem }]);
        fetchOrders();
      } else {
        const json = await res.json();
        toast.error(json.error || 'Failed to create purchase order');
      }
    } catch {
      toast.error('Failed to create purchase order');
    } finally {
      setSubmitting(false);
    }
  }

  async function handleStatusUpdate(orderId: string, status: string) {
    try {
      const res = await fetch(`/api/inventory/purchase-orders/${orderId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      });
      if (res.ok) {
        toast.success(`Purchase order status updated to ${status}`);
        fetchOrders();
        setDetailOpen(false);
      } else {
        toast.error('Failed to update purchase order');
      }
    } catch {
      toast.error('Failed to update purchase order');
    }
  }

  async function handleReceiveItems() {
    if (!selectedOrder) return;
    const validItems = receiveItems.filter((ri) => parseInt(ri.quantity) > 0);
    if (validItems.length === 0) {
      toast.error('Enter quantities to receive');
      return;
    }
    try {
      const res = await fetch(`/api/inventory/purchase-orders/${selectedOrder.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          receivedItems: validItems.map((ri) => ({
            itemId: ri.itemId,
            quantity: parseInt(ri.quantity),
          })),
        }),
      });
      if (res.ok) {
        toast.success('Items received successfully');
        setReceiveDialogOpen(false);
        fetchOrders();
        setDetailOpen(false);
      } else {
        toast.error('Failed to receive items');
      }
    } catch {
      toast.error('Failed to receive items');
    }
  }

  function openReceiveDialog() {
    if (!selectedOrderDetail) return;
    setReceiveItems(
      selectedOrderDetail.items.map((item) => ({
        itemId: item.id,
        quantity: String(item.quantity - item.receivedQty),
      }))
    );
    setReceiveDialogOpen(true);
  }

  function getPOStatusColor(status: string) {
    const colors: Record<string, string> = {
      draft: 'bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-400',
      sent: 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400',
      partially_received: 'bg-amber-100 text-amber-800 dark:bg-amber-950/30 dark:text-amber-400',
      received: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/30 dark:text-emerald-400',
      cancelled: 'bg-red-100 text-red-800 dark:bg-red-950/30 dark:text-red-400',
    };
    return colors[status] || colors.draft;
  }

  const totalPages = Math.ceil(total / limit);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold">Purchase Orders</h2>
          <p className="text-sm text-muted-foreground">Manage supplier purchase orders</p>
        </div>
        <Button className="bg-emerald-600 hover:bg-emerald-700" onClick={() => setDialogOpen(true)}>
          <Plus className="mr-2 size-4" />
          New PO
        </Button>
      </div>

      {/* Stats */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card className="relative overflow-hidden">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total POs</p>
                <p className="text-2xl font-bold">{total}</p>
              </div>
              <div className="flex size-10 items-center justify-center rounded-xl bg-emerald-50 dark:bg-emerald-950/30">
                <ClipboardList className="size-5 text-emerald-600" />
              </div>
            </div>
          </CardContent>
          <div className="absolute bottom-0 left-0 h-1 w-full bg-gradient-to-r from-emerald-500 to-emerald-600" />
        </Card>
        {[
          { status: 'draft', label: 'Draft', icon: ClipboardList, color: 'gray' },
          { status: 'sent', label: 'Sent', icon: Send, color: 'blue' },
          { status: 'received', label: 'Received', icon: PackageCheck, color: 'emerald' },
        ].map((s) => {
          const bgMap: Record<string, string> = {
            gray: 'bg-gray-50 dark:bg-gray-900/30',
            blue: 'bg-blue-50 dark:bg-blue-900/30',
            emerald: 'bg-emerald-50 dark:bg-emerald-950/30',
          };
          const textMap: Record<string, string> = {
            gray: 'text-gray-600',
            blue: 'text-blue-600',
            emerald: 'text-emerald-600',
          };
          const gradMap: Record<string, string> = {
            gray: 'from-gray-500 to-gray-600',
            blue: 'from-blue-500 to-blue-600',
            emerald: 'from-emerald-500 to-emerald-600',
          };
          return (
            <Card key={s.status} className="relative overflow-hidden">
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">{s.label}</p>
                    <p className={`text-2xl font-bold ${textMap[s.color]}`}>
                      {orders.filter((o) => o.status === s.status).length}
                    </p>
                  </div>
                  <div className={`flex size-10 items-center justify-center rounded-xl ${bgMap[s.color]}`}>
                    <s.icon className={`size-5 ${textMap[s.color]}`} />
                  </div>
                </div>
              </CardContent>
              <div className={`absolute bottom-0 left-0 h-1 w-full bg-gradient-to-r ${gradMap[s.color]}`} />
            </Card>
          );
        })}
      </div>

      {/* Status Filter */}
      <Card>
        <CardContent className="p-4">
          <div className="flex flex-wrap gap-2">
            {['all', 'draft', 'sent', 'partially_received', 'received', 'cancelled'].map((status) => (
              <Button
                key={status}
                variant={statusFilter === status ? 'default' : 'outline'}
                size="sm"
                className={statusFilter === status ? 'bg-emerald-600 hover:bg-emerald-700' : ''}
                onClick={() => { setStatusFilter(status); setPage(1); }}
              >
                {status === 'all' ? 'All' : status.replace('_', ' ').replace(/\b\w/g, (c) => c.toUpperCase())}
              </Button>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Purchase Orders Table */}
      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>PO #</TableHead>
                <TableHead>Vendor</TableHead>
                <TableHead>Items</TableHead>
                <TableHead>Total</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Expected</TableHead>
                <TableHead>Created</TableHead>
                <TableHead className="w-[60px]"></TableHead>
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
              ) : orders.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={8} className="text-center py-8 text-muted-foreground">
                    No purchase orders yet
                  </TableCell>
                </TableRow>
              ) : (
                orders.map((po) => (
                  <TableRow key={po.id}>
                    <TableCell className="font-medium text-sm">#{po.poNumber}</TableCell>
                    <TableCell className="text-sm">{po.supplierName}</TableCell>
                    <TableCell className="text-sm">{po._count?.items || po.items?.length || 0}</TableCell>
                    <TableCell className="text-sm font-medium">{formatPriceShort(po.totalAmount)}</TableCell>
                    <TableCell>
                      <Badge variant="secondary" className={`text-xs capitalize ${getPOStatusColor(po.status)}`}>
                        {po.status.replace('_', ' ')}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-sm text-muted-foreground">
                      {po.expectedDate ? formatDate(po.expectedDate) : '—'}
                    </TableCell>
                    <TableCell className="text-sm text-muted-foreground">
                      {formatDate(po.createdAt)}
                    </TableCell>
                    <TableCell>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="size-8"
                        onClick={() => openDetail(po)}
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

      {/* PO Detail Dialog */}
      <Dialog open={detailOpen} onOpenChange={setDetailOpen}>
        <DialogContent className="max-w-lg max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Purchase Order #{selectedOrder?.poNumber}</DialogTitle>
            <DialogDescription>Order details and status</DialogDescription>
          </DialogHeader>
          {selectedOrder && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium">{selectedOrder.supplierName}</p>
                  <Badge variant="secondary" className={`text-xs capitalize ${getPOStatusColor(selectedOrder.status)}`}>
                    {selectedOrder.status.replace('_', ' ')}
                  </Badge>
                </div>
                <p className="text-lg font-bold text-emerald-600">{formatPriceShort(selectedOrder.totalAmount)}</p>
              </div>
              <Separator />
              <div className="space-y-2">
                <p className="text-sm font-medium">Items</p>
                {(selectedOrderDetail?.items || selectedOrder.items)?.map((item) => (
                  <div key={item.id} className="flex items-center justify-between text-sm bg-muted/50 rounded-lg p-2">
                    <div>
                      <p className="font-medium">{item.product?.name || `Product #${item.productId.slice(0, 8)}`}</p>
                      <p className="text-xs text-muted-foreground">
                        {item.quantity} × {formatPriceShort(item.unitCost)} = {formatPriceShort(item.totalCost)}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-xs text-muted-foreground">Received: {item.receivedQty}/{item.quantity}</p>
                    </div>
                  </div>
                ))}
              </div>
              {selectedOrder.notes && (
                <div>
                  <p className="text-sm font-medium">Notes</p>
                  <p className="text-sm text-muted-foreground">{selectedOrder.notes}</p>
                </div>
              )}
              <div className="grid grid-cols-2 gap-3 text-sm">
                <div><span className="text-muted-foreground">Expected:</span> {selectedOrder.expectedDate ? formatDate(selectedOrder.expectedDate) : '—'}</div>
                <div><span className="text-muted-foreground">Ordered:</span> {selectedOrder.orderedAt ? formatDate(selectedOrder.orderedAt) : formatDate(selectedOrder.createdAt)}</div>
                <div><span className="text-muted-foreground">Received:</span> {selectedOrder.receivedAt ? formatDate(selectedOrder.receivedAt) : '—'}</div>
              </div>

              {/* Status Progression Buttons */}
              {selectedOrder.status !== 'received' && selectedOrder.status !== 'cancelled' && (
                <div className="flex flex-wrap gap-2 pt-2">
                  {selectedOrder.status === 'draft' && (
                    <Button className="bg-blue-600 hover:bg-blue-700" onClick={() => handleStatusUpdate(selectedOrder.id, 'sent')}>
                      <Send className="mr-2 size-4" />
                      Mark as Sent
                    </Button>
                  )}
                  {(selectedOrder.status === 'sent' || selectedOrder.status === 'partially_received') && (
                    <Button className="bg-emerald-600 hover:bg-emerald-700" onClick={openReceiveDialog}>
                      <PackageCheck className="mr-2 size-4" />
                      Receive Items
                    </Button>
                  )}
                  <Button variant="outline" className="text-red-600" onClick={() => handleStatusUpdate(selectedOrder.id, 'cancelled')}>
                    <XCircle className="mr-2 size-4" />
                    Cancel
                  </Button>
                </div>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Receive Items Dialog */}
      <Dialog open={receiveDialogOpen} onOpenChange={setReceiveDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Receive Items</DialogTitle>
            <DialogDescription>Enter received quantities for each item</DialogDescription>
          </DialogHeader>
          <div className="space-y-3">
            {selectedOrderDetail?.items.map((item, idx) => (
              <div key={item.id} className="flex items-center gap-3">
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium truncate">{item.product?.name || 'Unknown'}</p>
                  <p className="text-xs text-muted-foreground">
                    Ordered: {item.quantity} · Received: {item.receivedQty} · Pending: {item.quantity - item.receivedQty}
                  </p>
                </div>
                <Input
                  type="number"
                  min="0"
                  max={item.quantity - item.receivedQty}
                  value={receiveItems[idx]?.quantity || '0'}
                  onChange={(e) => {
                    const updated = [...receiveItems];
                    updated[idx] = { ...updated[idx], quantity: e.target.value };
                    setReceiveItems(updated);
                  }}
                  className="w-20"
                />
              </div>
            ))}
            <div className="flex justify-end gap-2 pt-2">
              <Button variant="outline" onClick={() => setReceiveDialogOpen(false)}>Cancel</Button>
              <Button className="bg-emerald-600 hover:bg-emerald-700" onClick={handleReceiveItems}>
                <PackageCheck className="mr-2 size-4" />
                Confirm Received
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Create PO Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-lg max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Create Purchase Order</DialogTitle>
            <DialogDescription>Add items to order from supplier</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Supplier Name *</Label>
              <Input
                value={form.supplierName}
                onChange={(e) => setForm({ ...form, supplierName: e.target.value })}
                placeholder="Enter supplier name"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <Label>Expected Date</Label>
                <Input
                  type="date"
                  value={form.expectedDate}
                  onChange={(e) => setForm({ ...form, expectedDate: e.target.value })}
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label>Notes</Label>
              <Textarea
                value={form.notes}
                onChange={(e) => setForm({ ...form, notes: e.target.value })}
                placeholder="Order notes..."
                rows={2}
              />
            </div>
            <Separator />
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <Label>Order Items</Label>
                <Button variant="outline" size="sm" onClick={addFormItem}>
                  <Plus className="mr-1 size-3.5" /> Add Item
                </Button>
              </div>
              {items.map((item, index) => (
                <div key={index} className="grid grid-cols-[1fr_70px_90px_32px] gap-2 items-end">
                  <div>
                    {index === 0 && <Label className="text-xs">Product</Label>}
                    <Select value={item.productId} onValueChange={(v) => updateFormItem(index, 'productId', v)}>
                      <SelectTrigger className="h-9">
                        <SelectValue placeholder="Select" />
                      </SelectTrigger>
                      <SelectContent>
                        {products.map((p) => (
                          <SelectItem key={p.id} value={p.id}>{p.name}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    {index === 0 && <Label className="text-xs">Qty</Label>}
                    <Input
                      type="number"
                      min="1"
                      value={item.quantity}
                      onChange={(e) => updateFormItem(index, 'quantity', e.target.value)}
                      className="h-9"
                    />
                  </div>
                  <div>
                    {index === 0 && <Label className="text-xs">Cost (৳)</Label>}
                    <Input
                      type="number"
                      min="0"
                      value={item.unitCost}
                      onChange={(e) => updateFormItem(index, 'unitCost', e.target.value)}
                      className="h-9"
                    />
                  </div>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="size-9 text-red-600"
                    onClick={() => removeFormItem(index)}
                    disabled={items.length === 1}
                  >
                    ×
                  </Button>
                </div>
              ))}
              {/* Total */}
              <div className="flex justify-end pt-2">
                <p className="text-sm font-medium">
                  Total: ৳{items.reduce((sum, item) => sum + ((parseInt(item.quantity) || 0) * (parseFloat(item.unitCost) || 0)), 0).toLocaleString()}
                </p>
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <Button variant="outline" onClick={() => setDialogOpen(false)}>Cancel</Button>
              <Button className="bg-emerald-600 hover:bg-emerald-700" disabled={submitting} onClick={handleSubmit}>
                {submitting ? 'Creating...' : 'Create PO'}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

export default PurchaseOrdersTab;
