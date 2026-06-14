'use client';

import {
  ClipboardList,
  Plus,
  Eye,
  PackageCheck,
  ChevronLeft,
  ChevronRight,
  Truck,
} from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { toast } from 'sonner';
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
import { formatPriceShort, formatDate, formatDateTime, getStatusColor } from '@/lib/utils-ecommerce';
import type { PurchaseOrder, Product, PurchaseOrderItem } from '@/types';

export function AdminPurchaseOrders() {
  const [orders, setOrders] = useState<PurchaseOrder[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [detailOpen, setDetailOpen] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState<PurchaseOrder | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({
    supplierName: '',
    notes: '',
    expectedDate: '',
  });
  const [items, setItems] = useState<Array<{ productId: string; quantity: string; unitCost: string }>>([
    { productId: '', quantity: '', unitCost: '' },
  ]);
  const limit = 10;

  useEffect(() => {
    fetchOrders();
  }, [page]);

  useEffect(() => {
    fetchProducts();
  }, []);

  async function fetchOrders() {
    setLoading(true);
    try {
      const res = await fetch(`/api/inventory/purchase-orders?page=${page}&limit=${limit}`);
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

  function addFormItem() {
    setItems([...items, { productId: '', quantity: '', unitCost: '' }]);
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
        setForm({ supplierName: '', notes: '', expectedDate: '' });
        setItems([{ productId: '', quantity: '', unitCost: '' }]);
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

  async function handleReceiveOrder(orderId: string) {
    try {
      const res = await fetch(`/api/inventory/purchase-orders/${orderId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: 'received' }),
      });
      if (res.ok) {
        toast.success('Purchase order marked as received');
        fetchOrders();
        setDetailOpen(false);
      } else {
        toast.error('Failed to update purchase order');
      }
    } catch {
      toast.error('Failed to update purchase order');
    }
  }

  const totalPages = Math.ceil(total / limit);

  return (
    <div className="p-4 lg:p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Purchase Orders</h1>
          <p className="text-muted-foreground">Manage supplier purchase orders</p>
        </div>
        <Button className="bg-emerald-600 hover:bg-emerald-700" onClick={() => setDialogOpen(true)}>
          <Plus className="mr-2 size-4" />
          New PO
        </Button>
      </div>

      {/* Stats */}
      <div className="grid gap-4 sm:grid-cols-4">
        <Card className="relative overflow-hidden">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Total POs</p>
                <p className="text-2xl font-bold">{total}</p>
              </div>
              <div className="flex size-12 items-center justify-center rounded-xl bg-emerald-50 dark:bg-emerald-950/30">
                <ClipboardList className="size-6 text-emerald-600" />
              </div>
            </div>
          </CardContent>
          <div className="absolute bottom-0 left-0 h-1 w-full bg-gradient-to-r from-emerald-500 to-emerald-600" />
        </Card>
        {(['pending', 'ordered', 'received'] as const).map((status, i) => {
          const colors = [
            'from-amber-500 to-amber-600',
            'from-teal-500 to-teal-600',
            'from-emerald-500 to-emerald-600',
          ];
          const bgColors = [
            'bg-amber-50 dark:bg-amber-950/30',
            'bg-teal-50 dark:bg-teal-950/30',
            'bg-emerald-50 dark:bg-emerald-950/30',
          ];
          const textColors = ['text-amber-600', 'text-teal-600', 'text-emerald-600'];
          const Icons = [ClipboardList, Truck, PackageCheck];
          const Icon = Icons[i];
          return (
            <Card key={status} className="relative overflow-hidden">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-muted-foreground capitalize">{status}</p>
                    <p className="text-2xl font-bold">{orders.filter((o) => o.status === status).length}</p>
                  </div>
                  <div className={`flex size-12 items-center justify-center rounded-xl ${bgColors[i]}`}>
                    <Icon className={`size-6 ${textColors[i]}`} />
                  </div>
                </div>
              </CardContent>
              <div className={`absolute bottom-0 left-0 h-1 w-full bg-gradient-to-r ${colors[i]}`} />
            </Card>
          );
        })}
      </div>

      {/* Purchase Orders Table */}
      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>PO Number</TableHead>
                <TableHead>Supplier</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Items</TableHead>
                <TableHead>Total</TableHead>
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
                    <TableCell>
                      <Badge variant="secondary" className={`text-xs capitalize ${getStatusColor(po.status)}`}>
                        {po.status}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-sm">{po.items?.length || 0}</TableCell>
                    <TableCell className="text-sm font-medium">{formatPriceShort(po.totalAmount)}</TableCell>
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
                        onClick={() => { setSelectedOrder(po); setDetailOpen(true); }}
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
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Purchase Order #{selectedOrder?.poNumber}</DialogTitle>
            <DialogDescription>Order details and status</DialogDescription>
          </DialogHeader>
          {selectedOrder && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium">{selectedOrder.supplierName}</p>
                  <Badge variant="secondary" className={`text-xs capitalize ${getStatusColor(selectedOrder.status)}`}>
                    {selectedOrder.status}
                  </Badge>
                </div>
                <p className="text-lg font-bold text-emerald-600">{formatPriceShort(selectedOrder.totalAmount)}</p>
              </div>
              <Separator />
              <div className="space-y-2">
                <p className="text-sm font-medium">Items</p>
                <div className="space-y-2">
                  {selectedOrder.items?.map((item) => (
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
              {selectedOrder.status !== 'received' && selectedOrder.status !== 'cancelled' && (
                <div className="flex justify-end">
                  <Button
                    className="bg-emerald-600 hover:bg-emerald-700"
                    onClick={() => handleReceiveOrder(selectedOrder.id)}
                  >
                    <PackageCheck className="mr-2 size-4" />
                    Mark as Received
                  </Button>
                </div>
              )}
            </div>
          )}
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
                <div key={index} className="grid grid-cols-[1fr_80px_100px_32px] gap-2 items-end">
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
                    {index === 0 && <Label className="text-xs">Unit Cost (৳)</Label>}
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

export default AdminPurchaseOrders;
