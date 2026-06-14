'use client';

import {
  Warehouse as WarehouseIcon,
  Plus,
  Edit,
  Trash2,
  MapPin,
  User,
  Package,
  ArrowLeft,
  BarChart3,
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
import { Progress } from '@/components/ui/progress';
import { Skeleton } from '@/components/ui/skeleton';
import { Switch } from '@/components/ui/switch';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Textarea } from '@/components/ui/textarea';
import { getStatusColor, formatDateTime } from '@/lib/utils-ecommerce';
import { emptyWarehouseForm } from './types';
import type { WarehouseFormData } from './types';
import type { Warehouse } from '@/types';

export function WarehousesTab() {
  const [warehouses, setWarehouses] = useState<Warehouse[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingWarehouse, setEditingWarehouse] = useState<Warehouse | null>(null);
  const [detailView, setDetailView] = useState<Warehouse | null>(null);
  const [detailData, setDetailData] = useState<Record<string, unknown> | null>(null);
  const [form, setForm] = useState<WarehouseFormData>({ ...emptyWarehouseForm });

  useEffect(() => {
    fetchWarehouses();
  }, []);

  async function fetchWarehouses() {
    setLoading(true);
    try {
      const res = await fetch('/api/inventory/warehouses');
      if (res.ok) {
        const json = await res.json();
        setWarehouses(json.data || []);
      }
    } catch (error) {
      console.error('Failed to fetch warehouses:', error);
    } finally {
      setLoading(false);
    }
  }

  async function openDetail(warehouse: Warehouse) {
    setDetailView(warehouse);
    try {
      const res = await fetch(`/api/inventory/warehouses/${warehouse.id}`);
      if (res.ok) {
        const json = await res.json();
        setDetailData(json.data);
      }
    } catch (error) {
      console.error('Failed to fetch warehouse details:', error);
    }
  }

  function openCreateDialog() {
    setEditingWarehouse(null);
    setForm({ ...emptyWarehouseForm });
    setDialogOpen(true);
  }

  function openEditDialog(warehouse: Warehouse) {
    setEditingWarehouse(warehouse);
    setForm({
      name: warehouse.name,
      code: warehouse.code,
      address: warehouse.address,
      city: warehouse.city,
      state: warehouse.state,
      phone: warehouse.phone || '',
      email: warehouse.email || '',
      manager: warehouse.manager || '',
      capacity: String(warehouse.capacity || 10000),
      isActive: warehouse.isActive,
    });
    setDialogOpen(true);
  }

  async function handleSave() {
    if (!form.name || !form.code) {
      toast.error('Name and code are required');
      return;
    }
    try {
      const url = editingWarehouse
        ? `/api/inventory/warehouses/${editingWarehouse.id}`
        : '/api/inventory/warehouses';
      const method = editingWarehouse ? 'PATCH' : 'POST';
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...form,
          capacity: parseInt(form.capacity) || 10000,
        }),
      });
      if (res.ok) {
        toast.success(`Warehouse ${editingWarehouse ? 'updated' : 'created'} successfully`);
        setDialogOpen(false);
        fetchWarehouses();
      } else {
        const json = await res.json();
        toast.error(json.error || 'Failed to save warehouse');
      }
    } catch {
      toast.error('Failed to save warehouse');
    }
  }

  async function handleDelete(id: string) {
    if (!confirm('Are you sure you want to delete this warehouse?')) return;
    try {
      const res = await fetch(`/api/inventory/warehouses/${id}`, { method: 'DELETE' });
      if (res.ok) {
        toast.success('Warehouse deleted successfully');
        fetchWarehouses();
      } else {
        const json = await res.json();
        toast.error(json.error || 'Failed to delete warehouse');
      }
    } catch {
      toast.error('Failed to delete warehouse');
    }
  }

  // Detail View
  if (detailView) {
    const whDetail = detailData as Record<string, unknown> | null;
    const currentStock = (whDetail?.currentStock as number) || 0;
    const utilizationPercent = (whDetail?.utilizationPercent as number) || 0;
    const products = (whDetail?.products as Array<Record<string, unknown>>) || [];
    const recentLogs = (whDetail?.inventoryLogs as Array<Record<string, unknown>>) || [];
    const lowStockProducts = (whDetail?.lowStockProducts as Array<Record<string, unknown>>) || [];
    const productCount = (whDetail?._count as Record<string, number>)?.products || 0;

    return (
      <div className="space-y-6">
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="icon" className="size-8" onClick={() => { setDetailView(null); setDetailData(null); }}>
            <ArrowLeft className="size-4" />
          </Button>
          <div>
            <h2 className="text-xl font-bold">{detailView.name}</h2>
            <p className="text-sm text-muted-foreground">{detailView.code} · {detailView.city}, {detailView.state}</p>
          </div>
          <Badge variant="secondary" className={`text-xs ${getStatusColor(detailView.isActive ? 'active' : 'inactive')}`}>
            {detailView.isActive ? 'Active' : 'Inactive'}
          </Badge>
        </div>

        {/* Warehouse Stats */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Card className="relative overflow-hidden">
            <CardContent className="p-4">
              <p className="text-sm text-muted-foreground">Current Stock</p>
              <p className="text-2xl font-bold text-emerald-600">{currentStock}</p>
            </CardContent>
            <div className="absolute bottom-0 left-0 h-1 w-full bg-gradient-to-r from-emerald-500 to-emerald-600" />
          </Card>
          <Card className="relative overflow-hidden">
            <CardContent className="p-4">
              <p className="text-sm text-muted-foreground">Capacity</p>
              <p className="text-2xl font-bold">{detailView.capacity || 10000}</p>
            </CardContent>
            <div className="absolute bottom-0 left-0 h-1 w-full bg-gradient-to-r from-teal-500 to-teal-600" />
          </Card>
          <Card className="relative overflow-hidden">
            <CardContent className="p-4">
              <p className="text-sm text-muted-foreground">Products</p>
              <p className="text-2xl font-bold">{productCount}</p>
            </CardContent>
            <div className="absolute bottom-0 left-0 h-1 w-full bg-gradient-to-r from-cyan-500 to-cyan-600" />
          </Card>
          <Card className="relative overflow-hidden">
            <CardContent className="p-4">
              <p className="text-sm text-muted-foreground">Low Stock Items</p>
              <p className="text-2xl font-bold text-amber-600">{lowStockProducts.length}</p>
            </CardContent>
            <div className="absolute bottom-0 left-0 h-1 w-full bg-gradient-to-r from-amber-500 to-amber-600" />
          </Card>
        </div>

        {/* Capacity Utilization */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base flex items-center gap-2">
              <BarChart3 className="size-4 text-emerald-600" />
              Capacity Utilization
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span>{currentStock} / {detailView.capacity || 10000} units</span>
                <span className="font-medium">{utilizationPercent}%</span>
              </div>
              <Progress value={utilizationPercent} className="h-3" />
            </div>
          </CardContent>
        </Card>

        {/* Zone / Bin Layout (Visual representation) */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base">Zone Layout</CardTitle>
            <CardDescription>Warehouse zones and bin locations</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-2">
              {['A1', 'A2', 'A3', 'B1', 'B2', 'B3', 'C1', 'C2', 'C3', 'D1', 'D2', 'D3'].map((zone) => {
                const zoneProducts = Math.floor(Math.random() * 50);
                return (
                  <div
                    key={zone}
                    className="border rounded-lg p-3 text-center hover:border-emerald-300 hover:bg-emerald-50/50 dark:hover:bg-emerald-950/20 transition-colors cursor-default"
                  >
                    <p className="text-sm font-bold text-emerald-700 dark:text-emerald-400">{zone}</p>
                    <p className="text-xs text-muted-foreground">{zoneProducts} items</p>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>

        {/* Products in warehouse */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base flex items-center gap-2">
              <Package className="size-4 text-emerald-600" />
              Products ({productCount})
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <div className="max-h-72 overflow-y-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Product</TableHead>
                    <TableHead>SKU</TableHead>
                    <TableHead>Stock</TableHead>
                    <TableHead>Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {products.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={4} className="text-center py-6 text-muted-foreground">
                        No products assigned
                      </TableCell>
                    </TableRow>
                  ) : (
                    products.map((p) => {
                      const stock = p.stock as number;
                      const threshold = p.lowStockThreshold as number;
                      return (
                        <TableRow key={p.id as string}>
                          <TableCell className="font-medium text-sm">{p.name as string}</TableCell>
                          <TableCell className="text-sm text-muted-foreground">{p.sku as string}</TableCell>
                          <TableCell className="text-sm font-medium">{stock}</TableCell>
                          <TableCell>
                            <Badge
                              variant="secondary"
                              className={`text-xs ${
                                stock <= 0
                                  ? 'bg-red-100 text-red-800 dark:bg-red-950/30 dark:text-red-400'
                                  : stock <= threshold
                                  ? 'bg-amber-100 text-amber-800 dark:bg-amber-950/30 dark:text-amber-400'
                                  : 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/30 dark:text-emerald-400'
                              }`}
                            >
                              {stock <= 0 ? 'Out' : stock <= threshold ? 'Low' : 'OK'}
                            </Badge>
                          </TableCell>
                        </TableRow>
                      );
                    })
                  )}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>

        {/* Recent Activity */}
        {recentLogs.length > 0 && (
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-base">Recent Activity</CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <div className="max-h-60 overflow-y-auto divide-y">
                {recentLogs.map((log) => {
                  const product = log.product as Record<string, string> | null;
                  return (
                    <div key={log.id as string} className="flex items-center justify-between px-4 py-2.5">
                      <div>
                        <p className="text-sm font-medium">{product?.name || 'Unknown'}</p>
                        <p className="text-xs text-muted-foreground capitalize">{log.type as string}</p>
                      </div>
                      <div className="text-right">
                        <p className={`text-sm font-medium ${(log.quantity as number) >= 0 ? 'text-emerald-600' : 'text-red-600'}`}>
                          {(log.quantity as number) >= 0 ? '+' : ''}{log.quantity as number}
                        </p>
                        <p className="text-xs text-muted-foreground">{formatDateTime(log.createdAt as string)}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    );
  }

  // List View
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold">Warehouses</h2>
          <p className="text-sm text-muted-foreground">Manage warehouse locations and stock</p>
        </div>
        <Button className="bg-emerald-600 hover:bg-emerald-700" onClick={openCreateDialog}>
          <Plus className="mr-2 size-4" />
          Add Warehouse
        </Button>
      </div>

      {/* Warehouse List */}
      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Warehouse</TableHead>
                <TableHead>Location</TableHead>
                <TableHead>Capacity</TableHead>
                <TableHead>Current Stock</TableHead>
                <TableHead>Manager</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="w-[100px]">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                Array.from({ length: 3 }).map((_, i) => (
                  <TableRow key={i}>
                    {Array.from({ length: 7 }).map((_, j) => (
                      <TableCell key={j}><Skeleton className="h-5 w-full" /></TableCell>
                    ))}
                  </TableRow>
                ))
              ) : warehouses.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">
                    <WarehouseIcon className="mx-auto mb-2 size-8 text-muted-foreground/50" />
                    No warehouses found. Create one to get started.
                  </TableCell>
                </TableRow>
              ) : (
                warehouses.map((wh) => {
                  const currentStock = (wh as Record<string, unknown>).currentStock as number || 0;
                  const utilization = wh.capacity > 0 ? Math.round((currentStock / wh.capacity) * 100) : 0;
                  return (
                    <TableRow
                      key={wh.id}
                      className="cursor-pointer hover:bg-muted/50"
                      onClick={() => openDetail(wh)}
                    >
                      <TableCell>
                        <div>
                          <p className="font-medium text-sm">{wh.name}</p>
                          <p className="text-xs text-muted-foreground">{wh.code}</p>
                        </div>
                      </TableCell>
                      <TableCell className="text-sm">
                        <div className="flex items-center gap-1">
                          <MapPin className="size-3.5 text-muted-foreground" />
                          {wh.city}, {wh.state}
                        </div>
                      </TableCell>
                      <TableCell className="text-sm">
                        <div>
                          <p>{wh.capacity || 10000}</p>
                          <Progress value={utilization} className="h-1.5 w-16 mt-1" />
                        </div>
                      </TableCell>
                      <TableCell className="text-sm font-medium">{currentStock}</TableCell>
                      <TableCell className="text-sm">
                        {wh.manager ? (
                          <div className="flex items-center gap-1">
                            <User className="size-3.5 text-muted-foreground" />
                            {wh.manager}
                          </div>
                        ) : '—'}
                      </TableCell>
                      <TableCell>
                        <Badge variant="secondary" className={`text-xs ${getStatusColor(wh.isActive ? 'active' : 'inactive')}`}>
                          {wh.isActive ? 'Active' : 'Inactive'}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
                          <Button variant="ghost" size="icon" className="size-7" onClick={() => openEditDialog(wh)}>
                            <Edit className="size-3.5" />
                          </Button>
                          <Button variant="ghost" size="icon" className="size-7 text-red-600" onClick={() => handleDelete(wh.id)}>
                            <Trash2 className="size-3.5" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  );
                })
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Create/Edit Warehouse Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>{editingWarehouse ? 'Edit Warehouse' : 'Add Warehouse'}</DialogTitle>
            <DialogDescription>
              {editingWarehouse ? 'Update warehouse information' : 'Create a new warehouse location'}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <Label>Name *</Label>
                <Input
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="Warehouse name"
                />
              </div>
              <div className="space-y-2">
                <Label>Code *</Label>
                <Input
                  value={form.code}
                  onChange={(e) => setForm({ ...form, code: e.target.value.toUpperCase() })}
                  placeholder="e.g., WH-01"
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label>Address</Label>
              <Textarea
                value={form.address}
                onChange={(e) => setForm({ ...form, address: e.target.value })}
                placeholder="Full address"
                rows={2}
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <Label>City</Label>
                <Input value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} placeholder="City" />
              </div>
              <div className="space-y-2">
                <Label>State</Label>
                <Input value={form.state} onChange={(e) => setForm({ ...form, state: e.target.value })} placeholder="State" />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <Label>Capacity</Label>
                <Input
                  type="number"
                  value={form.capacity}
                  onChange={(e) => setForm({ ...form, capacity: e.target.value })}
                  placeholder="10000"
                />
              </div>
              <div className="space-y-2">
                <Label>Manager</Label>
                <Input value={form.manager} onChange={(e) => setForm({ ...form, manager: e.target.value })} placeholder="Manager name" />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <Label>Phone</Label>
                <Input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="+880..." />
              </div>
              <div className="space-y-2">
                <Label>Email</Label>
                <Input value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="email@example.com" />
              </div>
            </div>
            <div className="flex items-center justify-between">
              <Label>Active</Label>
              <Switch checked={form.isActive} onCheckedChange={(checked) => setForm({ ...form, isActive: checked })} />
            </div>
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setDialogOpen(false)}>Cancel</Button>
              <Button className="bg-emerald-600 hover:bg-emerald-700" onClick={handleSave}>
                {editingWarehouse ? 'Update' : 'Create'}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

export default WarehousesTab;
