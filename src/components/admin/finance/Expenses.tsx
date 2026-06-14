'use client';

import { Plus, Check, X, Clock, Filter } from 'lucide-react';
import React, { useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';

type Status = 'approved' | 'pending' | 'rejected';

interface Expense {
  id: string; category: string; description: string; amount: number; date: string; status: Status;
}

const statusIcon = { approved: Check, pending: Clock, rejected: X };
const statusColor = { approved: 'bg-emerald-50 dark:bg-emerald-950/30 text-emerald-700 dark:text-emerald-400', pending: 'bg-amber-50 dark:bg-amber-950/30 text-amber-700 dark:text-amber-400', rejected: 'bg-red-50 dark:bg-red-950/30 text-red-700 dark:text-red-400' };

const initialExpenses: Expense[] = [
  { id: '1', category: 'Salaries', description: 'June payroll', amount: 850000, date: '2024-06-01', status: 'approved' },
  { id: '2', category: 'Infrastructure', description: 'AWS hosting', amount: 125000, date: '2024-06-03', status: 'approved' },
  { id: '3', category: 'Marketing', description: 'Facebook ads campaign', amount: 200000, date: '2024-06-05', status: 'pending' },
  { id: '4', category: 'Office', description: 'Office rent - June', amount: 180000, date: '2024-06-01', status: 'approved' },
  { id: '5', category: 'Software', description: 'ERP license renewal', amount: 75000, date: '2024-06-10', status: 'pending' },
  { id: '6', category: 'Travel', description: 'Sales team Dhaka trip', amount: 45000, date: '2024-06-12', status: 'rejected' },
  { id: '7', category: 'Legal', description: 'Compliance audit fee', amount: 95000, date: '2024-06-15', status: 'pending' },
];

const categories = ['Salaries', 'Infrastructure', 'Marketing', 'Office', 'Software', 'Travel', 'Legal', 'Other'];

export function Expenses() {
  const [expenses, setExpenses] = useState<Expense[]>(initialExpenses);
  const [open, setOpen] = useState(false);
  const [filterCat, setFilterCat] = useState<string>('all');
  const [form, setForm] = useState({ category: '', description: '', amount: '', date: '' });

  const filtered = filterCat === 'all' ? expenses : expenses.filter((e) => e.category === filterCat);
  const total = filtered.reduce((s, e) => s + e.amount, 0);

  const addExpense = () => {
    if (!form.category || !form.amount) return;
    setExpenses((prev) => [
      { id: String(Date.now()), category: form.category, description: form.description, amount: Number(form.amount), date: form.date || new Date().toISOString().slice(0, 10), status: 'pending' as Status },
      ...prev,
    ]);
    setForm({ category: '', description: '', amount: '', date: '' });
    setOpen(false);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Filter className="size-4 text-muted-foreground" />
          <Select value={filterCat} onValueChange={setFilterCat}>
            <SelectTrigger className="w-40"><SelectValue placeholder="Category" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Categories</SelectItem>
              {categories.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>
        <Button onClick={() => setOpen(true)} className="bg-emerald-600 hover:bg-emerald-700 text-white" size="sm">
          <Plus className="size-4 mr-1" /> Add Expense
        </Button>
      </div>

      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Category</TableHead>
                <TableHead>Description</TableHead>
                <TableHead>Amount</TableHead>
                <TableHead>Date</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((e) => {
                const Icon = statusIcon[e.status];
                return (
                  <TableRow key={e.id}>
                    <TableCell className="font-medium">{e.category}</TableCell>
                    <TableCell className="text-muted-foreground">{e.description}</TableCell>
                    <TableCell>৳{e.amount.toLocaleString()}</TableCell>
                    <TableCell className="text-muted-foreground">{e.date}</TableCell>
                    <TableCell>
                      <Badge variant="secondary" className={statusColor[e.status]}>
                        <Icon className="size-3 mr-1" />{e.status}
                      </Badge>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <div className="flex justify-end">
        <p className="text-sm font-medium">Total: <span className="text-emerald-600">৳{total.toLocaleString()}</span></p>
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>Add Expense</DialogTitle></DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Category</Label>
              <Select value={form.category} onValueChange={(v) => setForm((f) => ({ ...f, category: v }))}>
                <SelectTrigger><SelectValue placeholder="Select" /></SelectTrigger>
                <SelectContent>{categories.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}</SelectContent>
              </Select>
            </div>
            <div className="space-y-2"><Label>Description</Label><Input value={form.description} onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))} /></div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2"><Label>Amount (৳)</Label><Input type="number" value={form.amount} onChange={(e) => setForm((f) => ({ ...f, amount: e.target.value }))} /></div>
              <div className="space-y-2"><Label>Date</Label><Input type="date" value={form.date} onChange={(e) => setForm((f) => ({ ...f, date: e.target.value }))} /></div>
            </div>
            <Button onClick={addExpense} className="w-full bg-emerald-600 hover:bg-emerald-700 text-white">Add Expense</Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

export default Expenses;
