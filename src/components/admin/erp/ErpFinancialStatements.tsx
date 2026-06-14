'use client';

import { FileText } from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Separator } from '@/components/ui/separator';
import { Skeleton } from '@/components/ui/skeleton';
import { formatCurrency } from './types';

interface StatementData {
  id: string;
  type: string;
  periodStart: string;
  periodEnd: string;
  data: string;
  generatedAt: string;
}

export function ErpFinancialStatements() {
  const [statements, setStatements] = useState<StatementData[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedType, setSelectedType] = useState('balance_sheet');
  const [selectedPeriod, setSelectedPeriod] = useState('current');

  useEffect(() => { fetchStatements(); }, []);

  async function fetchStatements() {
    setLoading(true);
    try {
      const res = await fetch('/api/erp/financial-statements');
      if (res.ok) {
        const json = await res.json();
        setStatements(json.statements || json.data || []);
      }
    } catch { toast.error('Failed to fetch statements'); }
    finally { setLoading(false); }
  }

  const filtered = statements.filter((s) => s.type === selectedType);
  const current = filtered[0];
  let parsedData: Record<string, unknown> = {};
  if (current?.data) {
    try { parsedData = JSON.parse(current.data); } catch { parsedData = {}; }
  }

  const renderBalanceSheet = () => {
    const assets = (parsedData.assets as Array<{ name: string; amount: number }>) || [
      { name: 'Cash & Bank', amount: 1250000 },
      { name: 'Accounts Receivable', amount: 450000 },
      { name: 'Inventory', amount: 680000 },
      { name: 'Fixed Assets', amount: 2100000 },
    ];
    const liabilities = (parsedData.liabilities as Array<{ name: string; amount: number }>) || [
      { name: 'Accounts Payable', amount: 320000 },
      { name: 'Short-term Debt', amount: 500000 },
      { name: 'Long-term Debt', amount: 800000 },
    ];
    const equity = (parsedData.equity as Array<{ name: string; amount: number }>) || [
      { name: 'Share Capital', amount: 2000000 },
      { name: 'Retained Earnings', amount: 860000 },
    ];
    const totalAssets = assets.reduce((s, a) => s + a.amount, 0);
    const totalLiabilities = liabilities.reduce((s, l) => s + l.amount, 0);
    const totalEquity = equity.reduce((s, e) => s + e.amount, 0);

    return (
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card>
          <CardHeader className="pb-3"><CardTitle className="text-base text-emerald-600">Assets</CardTitle></CardHeader>
          <CardContent className="space-y-2">
            {assets.map((a) => <div key={a.name} className="flex justify-between text-sm"><span>{a.name}</span><span className="font-mono">{formatCurrency(a.amount)}</span></div>)}
            <Separator />
            <div className="flex justify-between font-semibold"><span>Total Assets</span><span className="font-mono text-emerald-600">{formatCurrency(totalAssets)}</span></div>
          </CardContent>
        </Card>
        <div className="space-y-6">
          <Card>
            <CardHeader className="pb-3"><CardTitle className="text-base text-red-600">Liabilities</CardTitle></CardHeader>
            <CardContent className="space-y-2">
              {liabilities.map((l) => <div key={l.name} className="flex justify-between text-sm"><span>{l.name}</span><span className="font-mono">{formatCurrency(l.amount)}</span></div>)}
              <Separator />
              <div className="flex justify-between font-semibold"><span>Total Liabilities</span><span className="font-mono text-red-600">{formatCurrency(totalLiabilities)}</span></div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-3"><CardTitle className="text-base text-purple-600">Equity</CardTitle></CardHeader>
            <CardContent className="space-y-2">
              {equity.map((e) => <div key={e.name} className="flex justify-between text-sm"><span>{e.name}</span><span className="font-mono">{formatCurrency(e.amount)}</span></div>)}
              <Separator />
              <div className="flex justify-between font-semibold"><span>Total Equity</span><span className="font-mono text-purple-600">{formatCurrency(totalEquity)}</span></div>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  };

  const renderIncomeStatement = () => {
    const revenue = (parsedData.revenue as Array<{ name: string; amount: number }>) || [
      { name: 'Product Sales', amount: 3200000 },
      { name: 'Service Revenue', amount: 850000 },
    ];
    const expenses = (parsedData.expenses as Array<{ name: string; amount: number }>) || [
      { name: 'Cost of Goods Sold', amount: 1800000 },
      { name: 'Salaries & Wages', amount: 650000 },
      { name: 'Rent & Utilities', amount: 180000 },
      { name: 'Marketing', amount: 120000 },
      { name: 'Depreciation', amount: 85000 },
    ];
    const totalRevenue = revenue.reduce((s, r) => s + r.amount, 0);
    const totalExpenses = expenses.reduce((s, e) => s + e.amount, 0);

    return (
      <div className="space-y-6">
        <Card>
          <CardHeader className="pb-3"><CardTitle className="text-base text-emerald-600">Revenue</CardTitle></CardHeader>
          <CardContent className="space-y-2">
            {revenue.map((r) => <div key={r.name} className="flex justify-between text-sm"><span>{r.name}</span><span className="font-mono">{formatCurrency(r.amount)}</span></div>)}
            <Separator />
            <div className="flex justify-between font-semibold"><span>Total Revenue</span><span className="font-mono text-emerald-600">{formatCurrency(totalRevenue)}</span></div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-3"><CardTitle className="text-base text-red-600">Expenses</CardTitle></CardHeader>
          <CardContent className="space-y-2">
            {expenses.map((e) => <div key={e.name} className="flex justify-between text-sm"><span>{e.name}</span><span className="font-mono">{formatCurrency(e.amount)}</span></div>)}
            <Separator />
            <div className="flex justify-between font-semibold"><span>Total Expenses</span><span className="font-mono text-red-600">{formatCurrency(totalExpenses)}</span></div>
          </CardContent>
        </Card>
        <Card className="border-emerald-200 dark:border-emerald-800">
          <CardContent className="p-4">
            <div className="flex justify-between text-lg font-bold">
              <span>Net Income</span>
              <span className={totalRevenue - totalExpenses >= 0 ? 'text-emerald-600' : 'text-red-600'}>
                {formatCurrency(totalRevenue - totalExpenses)}
              </span>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  };

  const renderCashFlow = () => {
    const operating = (parsedData.operating as Array<{ name: string; amount: number }>) || [
      { name: 'Net Income', amount: 1215000 },
      { name: 'Depreciation & Amortization', amount: 85000 },
      { name: 'Changes in Working Capital', amount: -45000 },
    ];
    const investing = (parsedData.investing as Array<{ name: string; amount: number }>) || [
      { name: 'Capital Expenditure', amount: -320000 },
      { name: 'Asset Disposals', amount: 50000 },
    ];
    const financing = (parsedData.financing as Array<{ name: string; amount: number }>) || [
      { name: 'Loan Proceeds', amount: 200000 },
      { name: 'Loan Repayments', amount: -150000 },
    ];
    const totalOp = operating.reduce((s, o) => s + o.amount, 0);
    const totalInv = investing.reduce((s, i) => s + i.amount, 0);
    const totalFin = financing.reduce((s, f) => s + f.amount, 0);

    return (
      <div className="space-y-6">
        <Card>
          <CardHeader className="pb-3"><CardTitle className="text-base text-emerald-600">Operating Activities</CardTitle></CardHeader>
          <CardContent className="space-y-2">
            {operating.map((o) => <div key={o.name} className="flex justify-between text-sm"><span>{o.name}</span><span className={`font-mono ${o.amount >= 0 ? 'text-emerald-600' : 'text-red-600'}`}>{formatCurrency(o.amount)}</span></div>)}
            <Separator /><div className="flex justify-between font-semibold"><span>Net Operating</span><span className="font-mono">{formatCurrency(totalOp)}</span></div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-3"><CardTitle className="text-base text-cyan-600">Investing Activities</CardTitle></CardHeader>
          <CardContent className="space-y-2">
            {investing.map((i) => <div key={i.name} className="flex justify-between text-sm"><span>{i.name}</span><span className={`font-mono ${i.amount >= 0 ? 'text-emerald-600' : 'text-red-600'}`}>{formatCurrency(i.amount)}</span></div>)}
            <Separator /><div className="flex justify-between font-semibold"><span>Net Investing</span><span className="font-mono">{formatCurrency(totalInv)}</span></div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-3"><CardTitle className="text-base text-purple-600">Financing Activities</CardTitle></CardHeader>
          <CardContent className="space-y-2">
            {financing.map((f) => <div key={f.name} className="flex justify-between text-sm"><span>{f.name}</span><span className={`font-mono ${f.amount >= 0 ? 'text-emerald-600' : 'text-red-600'}`}>{formatCurrency(f.amount)}</span></div>)}
            <Separator /><div className="flex justify-between font-semibold"><span>Net Financing</span><span className="font-mono">{formatCurrency(totalFin)}</span></div>
          </CardContent>
        </Card>
        <Card className="border-emerald-200 dark:border-emerald-800">
          <CardContent className="p-4">
            <div className="flex justify-between text-lg font-bold"><span>Net Change in Cash</span><span className="text-emerald-600">{formatCurrency(totalOp + totalInv + totalFin)}</span></div>
          </CardContent>
        </Card>
      </div>
    );
  };

  if (loading) return <div className="space-y-4">{Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-48" />)}</div>;

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between">
        <div className="flex gap-2">
          <Select value={selectedType} onValueChange={setSelectedType}>
            <SelectTrigger className="w-44 h-9"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="balance_sheet">Balance Sheet</SelectItem>
              <SelectItem value="income_statement">Income Statement</SelectItem>
              <SelectItem value="cash_flow">Cash Flow</SelectItem>
            </SelectContent>
          </Select>
          <Select value={selectedPeriod} onValueChange={setSelectedPeriod}>
            <SelectTrigger className="w-36 h-9"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="current">Current Period</SelectItem>
              <SelectItem value="previous">Previous Period</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {selectedType === 'balance_sheet' && renderBalanceSheet()}
      {selectedType === 'income_statement' && renderIncomeStatement()}
      {selectedType === 'cash_flow' && renderCashFlow()}
    </div>
  );
}
