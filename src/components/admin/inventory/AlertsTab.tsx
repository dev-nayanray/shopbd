'use client';

import {
  AlertTriangle,
  ShoppingCart,
  Settings2,
  Package,
  ChevronLeft,
  ChevronRight,
  TrendingDown,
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
import { Skeleton } from '@/components/ui/skeleton';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import type { StockAlert, Warehouse } from '@/types';

export function AlertsTab() {
  const [alerts, setAlerts] = useState<StockAlert[]>([]);
  const [warehouses, setWarehouses] = useState<Warehouse[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [warehouseFilter, setWarehouseFilter] = useState('all');
  const [severityFilter, setSeverityFilter] = useState('all');
  const [summary, setSummary] = useState({ totalAlerts: 0, outOfStock: 0, critical: 0, low: 0 });
  const [thresholdDialogOpen, setThresholdDialogOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<{ id: string; name: string; currentThreshold: number } | null>(null);
  const [newThreshold, setNewThreshold] = useState('');
  const [restockDialogOpen, setRestockDialogOpen] = useState(false);
  const [restockAlert, setRestockAlert] = useState<StockAlert | null>(null);
  const [restockQty, setRestockQty] = useState('');
  const [restockCost, setRestockCost] = useState('');
  const limit = 20;

  useEffect(() => {
    fetchAlerts();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, warehouseFilter]);

  useEffect(() => {
    fetchWarehouses();
  }, []);

  async function fetchAlerts() {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        page: page.toString(),
        limit: limit.toString(),
        ...(warehouseFilter !== 'all' && { warehouseId: warehouseFilter }),
      });
      const res = await fetch(`/api/inventory/alerts?${params}`);
      if (res.ok) {
        const json = await res.json();
        setAlerts(json.data || []);
        setTotal(json.pagination?.total || 0);
        setSummary(json.summary || { totalAlerts: 0, outOfStock: 0, critical: 0, low: 0 });
      }
    } catch (error) {
      console.error('Failed to fetch alerts:', error);
    } finally {
      setLoading(false);
    }
  }

  async function fetchWarehouses() {
    try {
      const res = await fetch('/api/inventory/warehouses?limit=100');
      if (res.ok) {
        const json = await res.json();
        setWarehouses(json.data || []);
      }
    } catch (error) {
      console.error('Failed to fetch warehouses:', error);
    }
  }

  async function updateThreshold() {
    if (!selectedProduct || !newThreshold) return;
    try {
      const res = await fetch('/api/inventory/alerts', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          productId: selectedProduct.id,
          lowStockThreshold: parseInt(newThreshold),
        }),
      });
      if (res.ok) {
        toast.success('Alert threshold updated');
        setThresholdDialogOpen(false);
        fetchAlerts();
      } else {
        toast.error('Failed to update threshold');
      }
    } catch {
      toast.error('Failed to update threshold');
    }
  }

  async function createRestockPO() {
    if (!restockAlert || !restockQty || !restockCost) {
      toast.error('Please fill in quantity and unit cost');
      return;
    }
    try {
      const res = await fetch('/api/inventory/purchase-orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          supplierName: 'Restock Order',
          notes: `Auto-generated restock for ${restockAlert.name} (Current stock: ${restockAlert.currentStock}, Threshold: ${restockAlert.lowStockThreshold})`,
          items: [{
            productId: restockAlert.id,
            quantity: parseInt(restockQty),
            unitCost: parseFloat(restockCost),
          }],
        }),
      });
      if (res.ok) {
        toast.success('Restock purchase order created');
        setRestockDialogOpen(false);
        setRestockQty('');
        setRestockCost('');
      } else {
        toast.error('Failed to create restock PO');
      }
    } catch {
      toast.error('Failed to create restock PO');
    }
  }

  function openThresholdDialog(productId: string, productName: string, currentThreshold: number) {
    setSelectedProduct({ id: productId, name: productName, currentThreshold });
    setNewThreshold(String(currentThreshold));
    setThresholdDialogOpen(true);
  }

  function getSeverityBadge(severity: string) {
    const colors: Record<string, string> = {
      out_of_stock: 'bg-red-100 text-red-800 dark:bg-red-950/30 dark:text-red-400',
      critical: 'bg-orange-100 text-orange-800 dark:bg-orange-950/30 dark:text-orange-400',
      low: 'bg-amber-100 text-amber-800 dark:bg-amber-950/30 dark:text-amber-400',
      warning: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-950/30 dark:text-yellow-400',
    };
    const labels: Record<string, string> = {
      out_of_stock: 'Out of Stock',
      critical: 'Critical',
      low: 'Low',
      warning: 'Warning',
    };
    return (
      <Badge variant="secondary" className={`text-xs ${colors[severity] || colors.warning}`}>
        {labels[severity] || severity}
      </Badge>
    );
  }

  const filteredAlerts = severityFilter === 'all'
    ? alerts
    : alerts.filter((a) => a.severity === severityFilter);

  const totalPages = Math.ceil(total / limit);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold">Stock Alerts</h2>
          <p className="text-sm text-muted-foreground">Products below minimum stock threshold</p>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card className="relative overflow-hidden">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total Alerts</p>
                <p className="text-2xl font-bold text-amber-600">{summary.totalAlerts}</p>
              </div>
              <div className="flex size-10 items-center justify-center rounded-xl bg-amber-50 dark:bg-amber-950/30">
                <AlertTriangle className="size-5 text-amber-600" />
              </div>
            </div>
          </CardContent>
          <div className="absolute bottom-0 left-0 h-1 w-full bg-gradient-to-r from-amber-500 to-amber-600" />
        </Card>
        <Card className="relative overflow-hidden">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Out of Stock</p>
                <p className="text-2xl font-bold text-red-600">{summary.outOfStock}</p>
              </div>
              <div className="flex size-10 items-center justify-center rounded-xl bg-red-50 dark:bg-red-950/30">
                <Package className="size-5 text-red-600" />
              </div>
            </div>
          </CardContent>
          <div className="absolute bottom-0 left-0 h-1 w-full bg-gradient-to-r from-red-500 to-red-600" />
        </Card>
        <Card className="relative overflow-hidden">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Critical</p>
                <p className="text-2xl font-bold text-orange-600">{summary.critical}</p>
              </div>
              <div className="flex size-10 items-center justify-center rounded-xl bg-orange-50 dark:bg-orange-950/30">
                <TrendingDown className="size-5 text-orange-600" />
              </div>
            </div>
          </CardContent>
          <div className="absolute bottom-0 left-0 h-1 w-full bg-gradient-to-r from-orange-500 to-orange-600" />
        </Card>
        <Card className="relative overflow-hidden">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Low Stock</p>
                <p className="text-2xl font-bold text-amber-600">{summary.low}</p>
              </div>
              <div className="flex size-10 items-center justify-center rounded-xl bg-amber-50 dark:bg-amber-950/30">
                <AlertTriangle className="size-5 text-amber-600" />
              </div>
            </div>
          </CardContent>
          <div className="absolute bottom-0 left-0 h-1 w-full bg-gradient-to-r from-amber-500 to-amber-600" />
        </Card>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="p-4">
          <div className="flex flex-col sm:flex-row gap-3">
            <Select value={warehouseFilter} onValueChange={(v) => { setWarehouseFilter(v); setPage(1); }}>
              <SelectTrigger className="w-full sm:w-[180px]">
                <SelectValue placeholder="Warehouse" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Warehouses</SelectItem>
                {warehouses.map((wh) => (
                  <SelectItem key={wh.id} value={wh.id}>{wh.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={severityFilter} onValueChange={setSeverityFilter}>
              <SelectTrigger className="w-full sm:w-[160px]">
                <SelectValue placeholder="Severity" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Severities</SelectItem>
                <SelectItem value="out_of_stock">Out of Stock</SelectItem>
                <SelectItem value="critical">Critical</SelectItem>
                <SelectItem value="low">Low</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Alerts Table */}
      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Product</TableHead>
                <TableHead>SKU</TableHead>
                <TableHead>Current Stock</TableHead>
                <TableHead>Threshold</TableHead>
                <TableHead>Deficit</TableHead>
                <TableHead>Warehouse</TableHead>
                <TableHead>Severity</TableHead>
                <TableHead className="w-[120px]">Actions</TableHead>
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
              ) : filteredAlerts.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={8} className="text-center py-8 text-muted-foreground">
                    <AlertTriangle className="mx-auto mb-2 size-8 text-muted-foreground/50" />
                    No stock alerts at this time
                  </TableCell>
                </TableRow>
              ) : (
                filteredAlerts.map((alert) => (
                  <TableRow key={alert.id}>
                    <TableCell className="font-medium text-sm">{alert.name}</TableCell>
                    <TableCell className="text-sm text-muted-foreground">{alert.sku}</TableCell>
                    <TableCell className="text-sm font-bold text-red-600">{alert.currentStock}</TableCell>
                    <TableCell className="text-sm text-muted-foreground">{alert.lowStockThreshold}</TableCell>
                    <TableCell className="text-sm font-medium text-red-600">-{alert.deficit}</TableCell>
                    <TableCell className="text-sm text-muted-foreground">{alert.warehouse?.name || '—'}</TableCell>
                    <TableCell>{getSeverityBadge(alert.severity)}</TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1">
                        <Button
                          variant="ghost"
                          size="icon"
                          className="size-7 text-emerald-600"
                          onClick={() => {
                            setRestockAlert(alert);
                            setRestockQty(String(alert.deficit));
                            setRestockCost('');
                            setRestockDialogOpen(true);
                          }}
                          title="Create Restock PO"
                        >
                          <ShoppingCart className="size-3.5" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="size-7"
                          onClick={() => openThresholdDialog(alert.id, alert.name, alert.lowStockThreshold)}
                          title="Configure Threshold"
                        >
                          <Settings2 className="size-3.5" />
                        </Button>
                      </div>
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

      {/* Threshold Config Dialog */}
      <Dialog open={thresholdDialogOpen} onOpenChange={setThresholdDialogOpen}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle>Configure Alert Threshold</DialogTitle>
            <DialogDescription>Set the low stock threshold for {selectedProduct?.name}</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Current Threshold</Label>
              <p className="text-sm text-muted-foreground">{selectedProduct?.currentThreshold}</p>
            </div>
            <div className="space-y-2">
              <Label>New Threshold</Label>
              <Input
                type="number"
                min="1"
                value={newThreshold}
                onChange={(e) => setNewThreshold(e.target.value)}
                placeholder="Enter new threshold"
              />
            </div>
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setThresholdDialogOpen(false)}>Cancel</Button>
              <Button className="bg-emerald-600 hover:bg-emerald-700" onClick={updateThreshold}>
                Update
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Restock PO Dialog */}
      <Dialog open={restockDialogOpen} onOpenChange={setRestockDialogOpen}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle>Quick Restock</DialogTitle>
            <DialogDescription>Create a purchase order for {restockAlert?.name}</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-1">
              <p className="text-sm">Current Stock: <span className="font-bold text-red-600">{restockAlert?.currentStock}</span></p>
              <p className="text-sm">Threshold: <span className="font-medium">{restockAlert?.lowStockThreshold}</span></p>
              <p className="text-sm">Deficit: <span className="font-medium text-red-600">-{restockAlert?.deficit}</span></p>
            </div>
            <div className="space-y-2">
              <Label>Quantity to Order</Label>
              <Input
                type="number"
                min="1"
                value={restockQty}
                onChange={(e) => setRestockQty(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label>Unit Cost (৳)</Label>
              <Input
                type="number"
                min="0"
                value={restockCost}
                onChange={(e) => setRestockCost(e.target.value)}
                placeholder="Enter unit cost"
              />
            </div>
            {restockQty && restockCost && (
              <p className="text-sm font-medium">
                Total: ৳{(parseInt(restockQty) * parseFloat(restockCost || '0')).toLocaleString()}
              </p>
            )}
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setRestockDialogOpen(false)}>Cancel</Button>
              <Button className="bg-emerald-600 hover:bg-emerald-700" onClick={createRestockPO}>
                <ShoppingCart className="mr-2 size-4" />
                Create PO
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

export default AlertsTab;
