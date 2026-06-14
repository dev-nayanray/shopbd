'use client';

import { Search, Eye, RotateCcw, Receipt, CreditCard, DollarSign, Smartphone } from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { formatDateTime, formatPrice } from '@/lib/utils-ecommerce';
import type { PosTransaction } from './types';

const typeColors: Record<string, string> = {
  sale: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/30 dark:text-emerald-300',
  refund: 'bg-red-100 text-red-700 dark:bg-red-950/30 dark:text-red-300',
  void: 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300',
};
const pmIcons: Record<string, React.ElementType> = { cash: DollarSign, card: CreditCard, mobile_wallet: Smartphone };

export function TransactionsTab() {
  const [transactions, setTransactions] = useState<PosTransaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filterMethod, setFilterMethod] = useState('all');
  const [filterType, setFilterType] = useState('all');
  const [showDetail, setShowDetail] = useState(false);
  const [selectedTxn, setSelectedTxn] = useState<PosTransaction | null>(null);
  const [showRefund, setShowRefund] = useState(false);
  const [refundTxn, setRefundTxn] = useState<PosTransaction | null>(null);

  useEffect(() => { fetchTransactions(); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (!loading) fetchTransactions(); }, [filterMethod, filterType]); // eslint-disable-line react-hooks/exhaustive-deps

  const fetchTransactions = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (filterMethod !== 'all') params.set('paymentMethod', filterMethod);
      if (filterType !== 'all') params.set('type', filterType);
      const res = await fetch(`/api/pos/transactions?${params.toString()}`);
      const data = await res.json();
      setTransactions(data.data || []);
    } catch { toast.error('Failed to fetch transactions'); } finally { setLoading(false); }
  };

  const handleRefund = async () => {
    if (!refundTxn) return;
    try {
      const res = await fetch('/api/pos/transactions', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sessionId: refundTxn.sessionId, type: 'refund', subtotal: -refundTxn.subtotal, taxAmount: -refundTxn.taxAmount, discountAmount: 0, totalAmount: -refundTxn.totalAmount, paymentMethod: refundTxn.paymentMethod, items: [] }),
      });
      const data = await res.json();
      if (data.success) { toast.success('Refund processed'); setShowRefund(false); setRefundTxn(null); fetchTransactions(); }
      else { toast.error(data.error || 'Refund failed'); }
    } catch { toast.error('Refund failed'); }
  };

  const parseItems = (s: string) => { try { return JSON.parse(s); } catch { return []; } };

  const filtered = transactions.filter(t => t.id.toLowerCase().includes(search.toLowerCase()) || t.receiptNumber?.toLowerCase().includes(search.toLowerCase()));

  if (loading) return (
    <div className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-3">{Array.from({ length: 3 }).map((_, i) => <Card key={i}><CardContent className="p-4"><Skeleton className="h-20 w-full" /></CardContent></Card>)}</div>
      <Card><CardContent className="p-0"><Skeleton className="h-64 w-full" /></CardContent></Card>
    </div>
  );

  const totalAmt = transactions.reduce((a, t) => a + t.totalAmount, 0);
  const refundCount = transactions.filter(t => t.type === 'refund').length;

  return (
    <div className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-3">
        <Card><CardContent className="p-4"><div className="text-sm text-muted-foreground">Total Transactions</div><div className="text-2xl font-bold">{transactions.length}</div></CardContent></Card>
        <Card><CardContent className="p-4"><div className="text-sm text-muted-foreground">Total Amount</div><div className="text-2xl font-bold">{formatPrice(totalAmt)}</div></CardContent></Card>
        <Card><CardContent className="p-4"><div className="text-sm text-muted-foreground">Refunds</div><div className="text-2xl font-bold text-red-600">{refundCount}</div></CardContent></Card>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
          <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search transactions..." className="pl-9" />
        </div>
        <Select value={filterMethod} onValueChange={setFilterMethod}>
          <SelectTrigger className="w-40"><SelectValue placeholder="Payment" /></SelectTrigger>
          <SelectContent><SelectItem value="all">All Methods</SelectItem><SelectItem value="cash">Cash</SelectItem><SelectItem value="card">Card</SelectItem><SelectItem value="mobile_wallet">Mobile Wallet</SelectItem></SelectContent>
        </Select>
        <Select value={filterType} onValueChange={setFilterType}>
          <SelectTrigger className="w-36"><SelectValue placeholder="Type" /></SelectTrigger>
          <SelectContent><SelectItem value="all">All Types</SelectItem><SelectItem value="sale">Sale</SelectItem><SelectItem value="refund">Refund</SelectItem><SelectItem value="void">Void</SelectItem></SelectContent>
        </Select>
      </div>

      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>ID</TableHead><TableHead className="hidden md:table-cell">Terminal</TableHead><TableHead className="hidden sm:table-cell">Items</TableHead>
                <TableHead>Total</TableHead><TableHead>Payment</TableHead><TableHead className="hidden lg:table-cell">Time</TableHead><TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.length === 0 ? (
                <TableRow><TableCell colSpan={7} className="text-center py-8 text-muted-foreground">No transactions found</TableCell></TableRow>
              ) : filtered.map(t => {
                const PI = pmIcons[t.paymentMethod] || DollarSign;
                const items = parseItems(t.items);
                return (
                  <TableRow key={t.id}>
                    <TableCell>
                      <div className="flex items-center gap-2"><Receipt className="size-4 text-emerald-600 shrink-0" />
                        <div><p className="font-mono text-xs">{t.receiptNumber || t.id.slice(0, 8)}</p><Badge className={`text-[10px] mt-0.5 ${typeColors[t.type] || typeColors.sale}`}>{t.type}</Badge></div>
                      </div>
                    </TableCell>
                    <TableCell className="hidden md:table-cell text-sm">{t.session?.terminal?.name || '—'}</TableCell>
                    <TableCell className="hidden sm:table-cell"><Badge variant="secondary" className="text-[10px]">{items.length} items</Badge></TableCell>
                    <TableCell className="font-medium">{formatPrice(t.totalAmount)}</TableCell>
                    <TableCell><div className="flex items-center gap-1.5"><PI className="size-3.5 text-muted-foreground" /><span className="text-xs capitalize">{t.paymentMethod.replace('_', ' ')}</span></div></TableCell>
                    <TableCell className="hidden lg:table-cell text-sm text-muted-foreground">{formatDateTime(t.createdAt)}</TableCell>
                    <TableCell className="text-right">
                      <div className="flex items-center justify-end gap-1">
                        <Button variant="ghost" size="sm" onClick={() => { setSelectedTxn(t); setShowDetail(true); }}><Eye className="size-4" /></Button>
                        {t.type === 'sale' && <Button variant="ghost" size="sm" className="text-red-600" onClick={() => { setRefundTxn(t); setShowRefund(true); }}><RotateCcw className="size-4" /></Button>}
                      </div>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Detail Dialog */}
      <Dialog open={showDetail} onOpenChange={setShowDetail}>
        <DialogContent className="max-w-lg">
          <DialogHeader><DialogTitle className="flex items-center gap-2"><Receipt className="size-5 text-emerald-600" /> Transaction Detail</DialogTitle><DialogDescription>{selectedTxn?.receiptNumber || selectedTxn?.id.slice(0, 8)}</DialogDescription></DialogHeader>
          {selectedTxn && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-3 text-sm">
                <div><span className="text-muted-foreground">Type:</span></div><div><Badge className={`text-[10px] ${typeColors[selectedTxn.type] || typeColors.sale}`}>{selectedTxn.type}</Badge></div>
                <div><span className="text-muted-foreground">Payment:</span></div><div className="capitalize">{selectedTxn.paymentMethod.replace('_', ' ')}</div>
                <div><span className="text-muted-foreground">Subtotal:</span></div><div>{formatPrice(selectedTxn.subtotal)}</div>
                <div><span className="text-muted-foreground">Tax:</span></div><div>{formatPrice(selectedTxn.taxAmount)}</div>
                <div><span className="text-muted-foreground">Discount:</span></div><div>{formatPrice(selectedTxn.discountAmount)}</div>
                <div><span className="text-muted-foreground font-semibold">Total:</span></div><div className="font-bold text-emerald-600">{formatPrice(selectedTxn.totalAmount)}</div>
                <div><span className="text-muted-foreground">Time:</span></div><div>{formatDateTime(selectedTxn.createdAt)}</div>
                <div><span className="text-muted-foreground">Offline:</span></div><div>{selectedTxn.isOffline ? 'Yes' : 'No'}</div>
              </div>
              {parseItems(selectedTxn.items).length > 0 && (
                <div className="border rounded-lg overflow-hidden">
                  <table className="w-full text-sm"><thead className="bg-muted/50"><tr><th className="text-left p-2 font-medium">Item</th><th className="text-center p-2 font-medium">Qty</th><th className="text-right p-2 font-medium">Price</th></tr></thead>
                    <tbody>{parseItems(selectedTxn.items).map((item: { name: string; qty: number; price: number }, i: number) => <tr key={i} className="border-t"><td className="p-2">{item.name}</td><td className="p-2 text-center">{item.qty}</td><td className="p-2 text-right">{formatPrice(item.price)}</td></tr>)}</tbody>
                  </table>
                </div>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Refund Dialog */}
      <Dialog open={showRefund} onOpenChange={setShowRefund}>
        <DialogContent className="max-w-md">
          <DialogHeader><DialogTitle>Confirm Refund</DialogTitle><DialogDescription>This will process a refund for this transaction</DialogDescription></DialogHeader>
          {refundTxn && (
            <div className="space-y-4">
              <div className="p-3 rounded-lg bg-red-50 dark:bg-red-950/20">
                <p className="text-sm">Refund amount: <span className="font-bold text-red-600">{formatPrice(refundTxn.totalAmount)}</span></p>
                <p className="text-xs text-muted-foreground mt-1">Receipt: {refundTxn.receiptNumber || refundTxn.id.slice(0, 8)}</p>
              </div>
              <div className="flex justify-end gap-2">
                <Button variant="outline" onClick={() => setShowRefund(false)}>Cancel</Button>
                <Button variant="destructive" onClick={handleRefund}><RotateCcw className="size-4 mr-1" /> Process Refund</Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
