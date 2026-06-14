'use client';

import { Plus, Search, DollarSign, Eye } from 'lucide-react';
import React, { useEffect, useState, useCallback } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { toast } from 'sonner';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { Skeleton } from '@/components/ui/skeleton';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { PAYROLL_STATUS_COLORS, formatCurrency } from './types';
import type { PayrollRun, PayrollItem } from './types';

export function HrmPayroll() {
  const [runs, setRuns] = useState<PayrollRun[]>([]);
  const [loading, setLoading] = useState(true);
  const [showDialog, setShowDialog] = useState(false);
  const [showPayslip, setShowPayslip] = useState<PayrollRun | null>(null);
  const [payrollItems, setPayrollItems] = useState<PayrollItem[]>([]);
  const [form, setForm] = useState({ period: `${new Date().getFullYear()}-${String(new Date().getMonth() + 1).padStart(2, '0')}` });

  const fetchData = useCallback(async () => {
    try {
      const res = await fetch('/api/hrm/payroll');
      if (res.ok) {
        const json = await res.json();
        setRuns(json.payrollRuns || json.data || []);
      }
    } catch { toast.error('Failed to fetch payroll'); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { fetchData(); }, [fetchData]);

  const handleCreate = async () => {
    try {
      const res = await fetch('/api/hrm/payroll', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      if (res.ok) {
        toast.success('Payroll run created');
        setShowDialog(false);
        fetchData();
      }
    } catch { toast.error('Failed to create payroll run'); }
  };

  const viewPayslip = async (run: PayrollRun) => {
    setShowPayslip(run);
    try {
      const res = await fetch(`/api/hrm/payroll?runId=${run.id}`);
      if (res.ok) {
        const json = await res.json();
        setPayrollItems(json.items || json.data || []);
      }
    } catch { /* ignore */ }
  };

  const chartData = runs.slice(0, 6).map((r) => ({ period: r.period, gross: r.totalGross, net: r.totalNet }));

  if (loading) return <div className="space-y-3">{Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} className="h-12" />)}</div>;

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <Button onClick={() => setShowDialog(true)} className="gap-1.5"><Plus className="size-4" /> Run Payroll</Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <Card className="lg:col-span-1">
          <CardHeader><CardTitle className="text-base">Payroll Summary</CardTitle></CardHeader>
          <CardContent>
            <div className="h-[250px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
                  <XAxis dataKey="period" tick={{ fontSize: 10 }} />
                  <YAxis tick={{ fontSize: 11 }} tickFormatter={(v) => `৳${(v / 1000).toFixed(0)}k`} />
                  <Tooltip formatter={(value: number) => formatCurrency(value)} />
                  <Bar dataKey="gross" fill="#94a3b8" radius={[4, 4, 0, 0]} name="Gross" />
                  <Bar dataKey="net" fill="#10b981" radius={[4, 4, 0, 0]} name="Net" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card className="lg:col-span-2">
          <CardHeader><CardTitle className="text-base">Payroll Runs</CardTitle></CardHeader>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Period</TableHead>
                  <TableHead className="text-right">Gross</TableHead>
                  <TableHead className="text-right">Deductions</TableHead>
                  <TableHead className="text-right">Net</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {runs.map((r) => (
                  <TableRow key={r.id}>
                    <TableCell className="font-mono">{r.period}</TableCell>
                    <TableCell className="text-right font-mono">{formatCurrency(r.totalGross)}</TableCell>
                    <TableCell className="text-right font-mono text-red-600">{formatCurrency(r.totalDeductions)}</TableCell>
                    <TableCell className="text-right font-mono text-emerald-600">{formatCurrency(r.totalNet)}</TableCell>
                    <TableCell><Badge className={PAYROLL_STATUS_COLORS[r.status] || ''}>{r.status}</Badge></TableCell>
                    <TableCell className="text-right">
                      <Button variant="ghost" size="icon" className="size-7" onClick={() => viewPayslip(r)}><Eye className="size-3.5" /></Button>
                    </TableCell>
                  </TableRow>
                ))}
                {runs.length === 0 && (
                  <TableRow><TableCell colSpan={6} className="text-center py-8 text-muted-foreground">No payroll runs found</TableCell></TableRow>
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>

      {/* Payslip Dialog */}
      <Dialog open={!!showPayslip} onOpenChange={() => setShowPayslip(null)}>
        <DialogContent className="max-w-2xl">
          <DialogHeader><DialogTitle>Payroll Run - {showPayslip?.period}</DialogTitle></DialogHeader>
          {showPayslip && (
            <div className="space-y-4">
              <div className="grid grid-cols-3 gap-4 text-sm">
                <div><span className="text-muted-foreground">Gross:</span> <span className="font-semibold">{formatCurrency(showPayslip.totalGross)}</span></div>
                <div><span className="text-muted-foreground">Deductions:</span> <span className="font-semibold text-red-600">{formatCurrency(showPayslip.totalDeductions)}</span></div>
                <div><span className="text-muted-foreground">Net:</span> <span className="font-semibold text-emerald-600">{formatCurrency(showPayslip.totalNet)}</span></div>
              </div>
              <Separator />
              <Table>
                <TableHeader><TableRow><TableHead>Employee</TableHead><TableHead className="text-right">Basic</TableHead><TableHead className="text-right">Overtime</TableHead><TableHead className="text-right">Tax</TableHead><TableHead className="text-right">Net Pay</TableHead></TableRow></TableHeader>
                <TableBody>
                  {payrollItems.map((item) => (
                    <TableRow key={item.id}>
                      <TableCell>{item.employee ? `${item.employee.firstName} ${item.employee.lastName}` : item.employeeId}</TableCell>
                      <TableCell className="text-right font-mono">{formatCurrency(item.basicSalary)}</TableCell>
                      <TableCell className="text-right font-mono">{formatCurrency(item.overtime)}</TableCell>
                      <TableCell className="text-right font-mono text-red-600">{formatCurrency(item.tax)}</TableCell>
                      <TableCell className="text-right font-mono text-emerald-600">{formatCurrency(item.netPay)}</TableCell>
                    </TableRow>
                  ))}
                  {payrollItems.length === 0 && (
                    <TableRow><TableCell colSpan={5} className="text-center py-6 text-muted-foreground">No payslip data available</TableCell></TableRow>
                  )}
                </TableBody>
              </Table>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Run Payroll Dialog */}
      <Dialog open={showDialog} onOpenChange={setShowDialog}>
        <DialogContent>
          <DialogHeader><DialogTitle>Run Payroll</DialogTitle><DialogDescription>Create a new payroll run for the selected period</DialogDescription></DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2"><Label>Period</Label><Input value={form.period} onChange={(e) => setForm((f) => ({ ...f, period: e.target.value }))} placeholder="e.g., 2024-01" /></div>
            <Button onClick={handleCreate} className="w-full" disabled={!form.period}>Create Payroll Run</Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
