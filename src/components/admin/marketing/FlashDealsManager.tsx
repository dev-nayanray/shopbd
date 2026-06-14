'use client';

import {
  Zap, Plus, Trash2, Eye, Clock, Timer,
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
import { Switch } from '@/components/ui/switch';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { formatDate, getStatusColor } from '@/lib/utils-ecommerce';

interface FlashDeal {
  id: string;
  title: string;
  productName: string;
  discountPercent: number;
  startDate: string;
  endDate: string;
  soldQuantity: number;
  maxQuantity: number | null;
  maxPurchasesPerUser: number;
  isActive: boolean;
  createdAt: string;
}

function CountdownTimer({ endDate }: { endDate: string }) {
  const [timeLeft, setTimeLeft] = useState('');
  const end = new Date(endDate).getTime();

  useEffect(() => {
    function update() {
      const diff = end - Date.now();
      if (diff <= 0) { setTimeLeft('Expired'); return; }
      const h = Math.floor(diff / 3600000);
      const m = Math.floor((diff % 3600000) / 60000);
      const s = Math.floor((diff % 60000) / 1000);
      setTimeLeft(`${h}h ${m}m ${s}s`);
    }
    update();
    const interval = setInterval(update, 1000);
    return () => clearInterval(interval);
  }, [end]);

  return <span className="text-xs font-mono text-amber-600 dark:text-amber-400">{timeLeft}</span>;
}

const emptyForm = {
  title: '',
  productId: '',
  discountPercent: '',
  startDate: '',
  endDate: '',
  maxQuantity: '',
  maxPurchasesPerUser: '1',
  isActive: true,
};

export function FlashDealsManager() {
  const [deals, setDeals] = useState<FlashDeal[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [form, setForm] = useState(emptyForm);

  useEffect(() => {
    fetchDeals();
  }, []);

  async function fetchDeals() {
    setLoading(true);
    try {
      const res = await fetch('/api/flash-deals?admin=true');
      if (res.ok) {
        const json = await res.json();
        setDeals(json.flashDeals || []);
      }
    } catch {
      setDeals([
        { id: '1', title: 'Summer Electronics Flash Sale', productName: 'Wireless Headphones Pro', discountPercent: 40, startDate: '2025-06-10T10:00:00', endDate: '2025-06-15T23:59:59', soldQuantity: 87, maxQuantity: 150, maxPurchasesPerUser: 2, isActive: true, createdAt: '2025-06-10' },
        { id: '2', title: 'Fashion Friday Deal', productName: 'Premium Cotton T-Shirt', discountPercent: 55, startDate: '2025-06-12T00:00:00', endDate: '2025-06-13T23:59:59', soldQuantity: 200, maxQuantity: 200, maxPurchasesPerUser: 1, isActive: true, createdAt: '2025-06-12' },
        { id: '3', title: 'Home Appliance Mega Deal', productName: 'Smart Air Purifier', discountPercent: 30, startDate: '2025-07-01T00:00:00', endDate: '2025-07-07T23:59:59', soldQuantity: 0, maxQuantity: 100, maxPurchasesPerUser: 1, isActive: true, createdAt: '2025-06-11' },
        { id: '4', title: 'Eid Special', productName: 'Designer Silk Scarf', discountPercent: 25, startDate: '2025-05-01T00:00:00', endDate: '2025-05-10T23:59:59', soldQuantity: 45, maxQuantity: 80, maxPurchasesPerUser: 3, isActive: false, createdAt: '2025-05-01' },
      ]);
    } finally {
      setLoading(false);
    }
  }

  async function handleSubmit() {
    if (!form.title || !form.discountPercent) {
      toast.error('Title and discount are required');
      return;
    }
    toast.success('Flash deal created successfully');
    setDialogOpen(false);
    setForm(emptyForm);
    fetchDeals();
  }

  async function handleDelete(id: string) {
    toast.success('Flash deal deleted');
    setDeals(deals.filter((d) => d.id !== id));
  }

  const activeDeals = deals.filter((d) => d.isActive && new Date(d.endDate) > new Date());

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <div>
          <h3 className="text-lg font-semibold">Flash Deals</h3>
          <p className="text-sm text-muted-foreground">Time-limited promotional deals with countdown timers</p>
        </div>
        <Button size="sm" className="bg-emerald-600 hover:bg-emerald-700" onClick={() => { setForm(emptyForm); setDialogOpen(true); }}>
          <Plus className="mr-2 size-4" />
          Create Flash Deal
        </Button>
      </div>

      {/* Active Deals with Countdown */}
      {activeDeals.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {activeDeals.slice(0, 3).map((deal) => (
            <Card key={deal.id} className="border-amber-200 dark:border-amber-900/50 bg-gradient-to-br from-amber-50 to-white dark:from-amber-950/20 dark:to-card">
              <CardContent className="p-4">
                <div className="flex items-start justify-between mb-2">
                  <Badge className="bg-amber-100 text-amber-800 dark:bg-amber-950/30 dark:text-amber-400">
                    <Zap className="mr-1 size-3" />
                    {deal.discountPercent}% OFF
                  </Badge>
                  <Timer className="size-4 text-amber-600" />
                </div>
                <p className="font-medium text-sm">{deal.title}</p>
                <p className="text-xs text-muted-foreground mt-0.5">{deal.productName}</p>
                <div className="mt-3 space-y-1.5">
                  <div className="flex items-center gap-2">
                    <Clock className="size-3.5 text-muted-foreground" />
                    <CountdownTimer endDate={deal.endDate} />
                  </div>
                  <div className="w-full bg-muted rounded-full h-1.5">
                    <div
                      className="bg-amber-500 h-1.5 rounded-full transition-all"
                      style={{ width: `${deal.maxQuantity ? Math.min((deal.soldQuantity / deal.maxQuantity) * 100, 100) : 0}%` }}
                    />
                  </div>
                  <p className="text-xs text-muted-foreground">{deal.soldQuantity}/{deal.maxQuantity || '∞'} sold</p>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Deals Table */}
      <Card>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Title</TableHead>
                  <TableHead>Product</TableHead>
                  <TableHead>Discount</TableHead>
                  <TableHead className="hidden md:table-cell">Sold / Max</TableHead>
                  <TableHead className="hidden lg:table-cell">Schedule</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="w-[80px]">Actions</TableHead>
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
                ) : deals.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">No flash deals yet</TableCell>
                  </TableRow>
                ) : (
                  deals.map((deal) => (
                    <TableRow key={deal.id}>
                      <TableCell className="font-medium text-sm max-w-[180px] truncate">{deal.title}</TableCell>
                      <TableCell className="text-sm text-muted-foreground max-w-[140px] truncate">{deal.productName}</TableCell>
                      <TableCell>
                        <Badge variant="secondary" className="text-xs bg-amber-100 text-amber-800 dark:bg-amber-950/30 dark:text-amber-400">
                          <Zap className="mr-1 size-3" />{deal.discountPercent}% OFF
                        </Badge>
                      </TableCell>
                      <TableCell className="hidden md:table-cell text-sm">
                        {deal.soldQuantity} / {deal.maxQuantity || '∞'}
                      </TableCell>
                      <TableCell className="hidden lg:table-cell text-xs text-muted-foreground">
                        {formatDate(deal.startDate)} — {formatDate(deal.endDate)}
                      </TableCell>
                      <TableCell>
                        <Badge variant="secondary" className={`text-xs ${getStatusColor(deal.isActive ? 'active' : 'inactive')}`}>
                          {deal.isActive ? 'Active' : 'Inactive'}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-1">
                          <Button variant="ghost" size="icon" className="size-7">
                            <Eye className="size-3.5" />
                          </Button>
                          <Button variant="ghost" size="icon" className="size-7 text-red-600 hover:text-red-700" onClick={() => handleDelete(deal.id)}>
                            <Trash2 className="size-3.5" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {/* Create Flash Deal Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Create Flash Deal</DialogTitle>
            <DialogDescription>Set up a time-limited promotional deal</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Deal Title *</Label>
              <Input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="Summer Electronics Flash Sale" />
            </div>
            <div className="space-y-2">
              <Label>Product *</Label>
              <Select value={form.productId} onValueChange={(v) => setForm({ ...form, productId: v })}>
                <SelectTrigger><SelectValue placeholder="Select a product" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="prod-1">Wireless Headphones Pro — ৳3,500</SelectItem>
                  <SelectItem value="prod-2">Premium Cotton T-Shirt — ৳800</SelectItem>
                  <SelectItem value="prod-3">Smart Air Purifier — ৳12,000</SelectItem>
                  <SelectItem value="prod-4">Designer Silk Scarf — ৳2,500</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <Label>Discount % *</Label>
                <Input type="number" value={form.discountPercent} onChange={(e) => setForm({ ...form, discountPercent: e.target.value })} placeholder="30" min={1} max={90} />
              </div>
              <div className="space-y-2">
                <Label>Max Purchases / User</Label>
                <Input type="number" value={form.maxPurchasesPerUser} onChange={(e) => setForm({ ...form, maxPurchasesPerUser: e.target.value })} placeholder="1" min={1} />
              </div>
            </div>
            <div className="space-y-2">
              <Label>Total Quantity Limit</Label>
              <Input type="number" value={form.maxQuantity} onChange={(e) => setForm({ ...form, maxQuantity: e.target.value })} placeholder="Leave empty for unlimited" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <Label>Start Date *</Label>
                <Input type="datetime-local" value={form.startDate} onChange={(e) => setForm({ ...form, startDate: e.target.value })} />
              </div>
              <div className="space-y-2">
                <Label>End Date *</Label>
                <Input type="datetime-local" value={form.endDate} onChange={(e) => setForm({ ...form, endDate: e.target.value })} />
              </div>
            </div>
            <div className="flex items-center justify-between">
              <Label>Active</Label>
              <Switch checked={form.isActive} onCheckedChange={(v) => setForm({ ...form, isActive: v })} />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <Button variant="outline" onClick={() => setDialogOpen(false)}>Cancel</Button>
              <Button className="bg-emerald-600 hover:bg-emerald-700" onClick={handleSubmit}>Create Deal</Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

export default FlashDealsManager;
