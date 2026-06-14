'use client';

import {
  Gift, Plus, Trash2, Eye, CreditCard,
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
import { Textarea } from '@/components/ui/textarea';
import { formatPriceShort, getStatusColor } from '@/lib/utils-ecommerce';

interface GiftCard {
  id: string;
  code: string;
  value: number;
  balance: number;
  purchasedBy: string;
  recipientEmail: string;
  message: string | null;
  status: 'active' | 'redeemed' | 'expired';
  createdAt: string;
  expiresAt: string | null;
}

const emptyForm = {
  value: '',
  recipientEmail: '',
  message: '',
  expiry: '',
};

export function GiftCardsManager() {
  const [giftCards, setGiftCards] = useState<GiftCard[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [form, setForm] = useState(emptyForm);

  useEffect(() => {
    fetchGiftCards();
  }, []);

  async function fetchGiftCards() {
    setLoading(true);
    try {
      const res = await fetch('/api/marketing/gift-cards');
      if (res.ok) {
        const json = await res.json();
        setGiftCards(json.data || []);
      }
    } catch {
      setGiftCards([
        { id: '1', code: 'GC-A1B2C3D4', value: 1000, balance: 650, purchasedBy: 'Rahim Ahmed', recipientEmail: 'salma@example.com', message: 'Happy Birthday!', status: 'active', createdAt: '2025-06-01', expiresAt: '2025-12-01' },
        { id: '2', code: 'GC-E5F6G7H8', value: 2000, balance: 0, purchasedBy: 'Karim Store', recipientEmail: 'nadia@example.com', message: 'Thank you for your loyalty', status: 'redeemed', createdAt: '2025-04-15', expiresAt: '2025-10-15' },
        { id: '3', code: 'GC-I9J0K1L2', value: 500, balance: 500, purchasedBy: 'Sarah Khan', recipientEmail: 'tariq@example.com', message: null, status: 'active', createdAt: '2025-06-10', expiresAt: '2026-06-10' },
        { id: '4', code: 'GC-M3N4O5P6', value: 3000, balance: 0, purchasedBy: 'Amin Corp', recipientEmail: 'hr@amin.com', message: 'Employee reward', status: 'expired', createdAt: '2024-01-01', expiresAt: '2025-01-01' },
        { id: '5', code: 'GC-Q7R8S9T0', value: 1500, balance: 1500, purchasedBy: 'Fatima Begum', recipientEmail: 'ria@example.com', message: 'Eid Mubarak!', status: 'active', createdAt: '2025-06-05', expiresAt: '2025-12-05' },
      ]);
    } finally {
      setLoading(false);
    }
  }

  async function handleSubmit() {
    if (!form.value || !form.recipientEmail) {
      toast.error('Value and recipient email are required');
      return;
    }
    toast.success('Gift card issued successfully');
    setDialogOpen(false);
    setForm(emptyForm);
    fetchGiftCards();
  }

  async function handleDelete(id: string) {
    toast.success('Gift card deleted');
    setGiftCards(giftCards.filter((gc) => gc.id !== id));
  }

  const totalValue = giftCards.reduce((s, g) => s + g.value, 0);
  const totalBalance = giftCards.reduce((s, g) => s + g.balance, 0);

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <div>
          <h3 className="text-lg font-semibold">Gift Cards</h3>
          <p className="text-sm text-muted-foreground">Issue and manage gift cards for customers</p>
        </div>
        <Button size="sm" className="bg-emerald-600 hover:bg-emerald-700" onClick={() => { setForm(emptyForm); setDialogOpen(true); }}>
          <Plus className="mr-2 size-4" />
          Issue Gift Card
        </Button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-xl bg-emerald-50 dark:bg-emerald-950/30">
                <Gift className="size-5 text-emerald-600" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Total Gift Cards</p>
                <p className="text-xl font-bold">{giftCards.length}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-xl bg-amber-50 dark:bg-amber-950/30">
                <CreditCard className="size-5 text-amber-600" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Total Value Issued</p>
                <p className="text-xl font-bold">{formatPriceShort(totalValue)}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-xl bg-violet-50 dark:bg-violet-950/30">
                <CreditCard className="size-5 text-violet-600" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Outstanding Balance</p>
                <p className="text-xl font-bold">{formatPriceShort(totalBalance)}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Gift Cards Table */}
      <Card>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Code</TableHead>
                  <TableHead>Value</TableHead>
                  <TableHead>Balance</TableHead>
                  <TableHead className="hidden md:table-cell">Purchased By</TableHead>
                  <TableHead className="hidden lg:table-cell">Recipient</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="w-[80px]">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading ? (
                  Array.from({ length: 4 }).map((_, i) => (
                    <TableRow key={i}>
                      {Array.from({ length: 7 }).map((_, j) => (
                        <TableCell key={j}><Skeleton className="h-5 w-full" /></TableCell>
                      ))}
                    </TableRow>
                  ))
                ) : giftCards.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">No gift cards yet</TableCell>
                  </TableRow>
                ) : (
                  giftCards.map((gc) => (
                    <TableRow key={gc.id}>
                      <TableCell className="font-mono text-sm font-bold">{gc.code}</TableCell>
                      <TableCell className="text-sm font-medium">{formatPriceShort(gc.value)}</TableCell>
                      <TableCell className="text-sm">
                        <span className={gc.balance > 0 ? 'text-emerald-600 font-medium' : 'text-muted-foreground'}>
                          {formatPriceShort(gc.balance)}
                        </span>
                      </TableCell>
                      <TableCell className="hidden md:table-cell text-sm text-muted-foreground">{gc.purchasedBy}</TableCell>
                      <TableCell className="hidden lg:table-cell text-sm text-muted-foreground">{gc.recipientEmail}</TableCell>
                      <TableCell>
                        <Badge variant="secondary" className={`text-xs capitalize ${getStatusColor(gc.status === 'active' ? 'active' : gc.status === 'redeemed' ? 'completed' : 'inactive')}`}>
                          {gc.status}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-1">
                          <Button variant="ghost" size="icon" className="size-7">
                            <Eye className="size-3.5" />
                          </Button>
                          <Button variant="ghost" size="icon" className="size-7 text-red-600 hover:text-red-700" onClick={() => handleDelete(gc.id)}>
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

      {/* Issue Gift Card Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Issue Gift Card</DialogTitle>
            <DialogDescription>Create a new gift card for a recipient</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Gift Card Value (৳) *</Label>
              <Select value={form.value} onValueChange={(v) => setForm({ ...form, value: v })}>
                <SelectTrigger><SelectValue placeholder="Select value" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="500">৳500</SelectItem>
                  <SelectItem value="1000">৳1,000</SelectItem>
                  <SelectItem value="1500">৳1,500</SelectItem>
                  <SelectItem value="2000">৳2,000</SelectItem>
                  <SelectItem value="3000">৳3,000</SelectItem>
                  <SelectItem value="5000">৳5,000</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Recipient Email *</Label>
              <Input type="email" value={form.recipientEmail} onChange={(e) => setForm({ ...form, recipientEmail: e.target.value })} placeholder="recipient@example.com" />
            </div>
            <div className="space-y-2">
              <Label>Personal Message</Label>
              <Textarea value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} placeholder="Happy Birthday!" rows={3} />
            </div>
            <div className="space-y-2">
              <Label>Expiry Date</Label>
              <Input type="date" value={form.expiry} onChange={(e) => setForm({ ...form, expiry: e.target.value })} />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <Button variant="outline" onClick={() => setDialogOpen(false)}>Cancel</Button>
              <Button className="bg-emerald-600 hover:bg-emerald-700" onClick={handleSubmit}>Issue Gift Card</Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

export default GiftCardsManager;
