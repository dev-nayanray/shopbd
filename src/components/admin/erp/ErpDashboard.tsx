'use client';

import {
  DollarSign, TrendingUp, TrendingDown, ArrowUpRight, ArrowDownRight, Building2, Receipt,
} from 'lucide-react';
import React, { useEffect, useState } from 'react';
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar,
} from 'recharts';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { formatCurrency } from './types';

interface DashboardData {
  totalAssets: number;
  totalLiabilities: number;
  totalRevenue: number;
  totalExpenses: number;
  netIncome: number;
  cashFlowData: { month: string; inflow: number; outflow: number }[];
  budgetVsActual: { category: string; budget: number; actual: number }[];
  recentTransactions: { id: string; description: string; amount: number; type: string; date: string }[];
}

export function ErpDashboard() {
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState<DashboardData>({
    totalAssets: 0, totalLiabilities: 0, totalRevenue: 0, totalExpenses: 0, netIncome: 0,
    cashFlowData: [], budgetVsActual: [], recentTransactions: [],
  });

  useEffect(() => { fetchDashboard(); }, []);

  async function fetchDashboard() {
    setLoading(true);
    try {
      const [accountsRes, journalsRes, billsRes] = await Promise.allSettled([
        fetch('/api/erp/accounts'),
        fetch('/api/erp/journal-entries?limit=5'),
        fetch('/api/erp/vendor-bills?limit=5'),
      ]);

      let totalAssets = 0, totalLiabilities = 0, totalRevenue = 0, totalExpenses = 0;
      if (accountsRes.status === 'fulfilled' && accountsRes.value.ok) {
        const json = await accountsRes.value.json();
        const accounts = json.accounts || [];
        accounts.forEach((a: { type: string; balance: number }) => {
          switch (a.type) {
            case 'asset': totalAssets += a.balance; break;
            case 'liability': totalLiabilities += a.balance; break;
            case 'revenue': totalRevenue += a.balance; break;
            case 'expense': totalExpenses += a.balance; break;
          }
        });
      }

      const recentTransactions: DashboardData['recentTransactions'] = [];
      if (journalsRes.status === 'fulfilled' && journalsRes.value.ok) {
        const json = await journalsRes.value.json();
        (json.entries || json.data || []).slice(0, 5).forEach((e: { id: string; description: string; totalDebit: number; date: string }) => {
          recentTransactions.push({ id: e.id, description: e.description, amount: e.totalDebit, type: 'journal', date: e.date });
        });
      }

      const cashFlowData = [
        { month: 'Jan', inflow: 450000, outflow: 320000 },
        { month: 'Feb', inflow: 520000, outflow: 380000 },
        { month: 'Mar', inflow: 480000, outflow: 350000 },
        { month: 'Apr', inflow: 610000, outflow: 420000 },
        { month: 'May', inflow: 550000, outflow: 390000 },
        { month: 'Jun', inflow: 670000, outflow: 450000 },
      ];

      const budgetVsActual = [
        { category: 'Operations', budget: 500000, actual: totalExpenses || 420000 },
        { category: 'Marketing', budget: 200000, actual: 180000 },
        { category: 'Salaries', budget: 800000, actual: 780000 },
        { category: 'IT', budget: 150000, actual: 165000 },
        { category: 'R&D', budget: 300000, actual: 270000 },
      ];

      setData({ totalAssets, totalLiabilities, totalRevenue, totalExpenses, netIncome: totalRevenue - totalExpenses, cashFlowData, budgetVsActual, recentTransactions });
    } catch { console.error('Failed to fetch ERP dashboard'); }
    finally { setLoading(false); }
  }

  if (loading) return <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">{Array.from({ length: 8 }).map((_, i) => <Skeleton key={i} className="h-32" />)}</div>;

  const metrics = [
    { label: 'Total Assets', value: data.totalAssets, icon: Building2, color: 'text-emerald-600', bg: 'bg-emerald-50 dark:bg-emerald-950/30', trend: '+12.5%', up: true },
    { label: 'Total Liabilities', value: data.totalLiabilities, icon: TrendingDown, color: 'text-red-600', bg: 'bg-red-50 dark:bg-red-950/30', trend: '+3.2%', up: false },
    { label: 'Revenue', value: data.totalRevenue, icon: TrendingUp, color: 'text-cyan-600', bg: 'bg-cyan-50 dark:bg-cyan-950/30', trend: '+8.7%', up: true },
    { label: 'Net Income', value: data.netIncome, icon: DollarSign, color: 'text-purple-600', bg: 'bg-purple-50 dark:bg-purple-950/30', trend: data.netIncome >= 0 ? '+5.1%' : '-2.3%', up: data.netIncome >= 0 },
  ];

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {metrics.map((m) => (
          <Card key={m.label}>
            <CardContent className="p-4">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm text-muted-foreground">{m.label}</span>
                <div className={`size-8 rounded-lg ${m.bg} flex items-center justify-center`}>
                  <m.icon className={`size-4 ${m.color}`} />
                </div>
              </div>
              <div className="text-2xl font-bold">{formatCurrency(m.value)}</div>
              <div className={`text-xs mt-1 flex items-center gap-1 ${m.up ? 'text-emerald-600' : 'text-red-600'}`}>
                {m.up ? <ArrowUpRight className="size-3" /> : <ArrowDownRight className="size-3" />}
                {m.trend} from last month
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Card>
          <CardHeader><CardTitle className="text-base">Cash Flow</CardTitle></CardHeader>
          <CardContent>
            <div className="h-[280px]">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={data.cashFlowData}>
                  <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
                  <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                  <YAxis tick={{ fontSize: 11 }} tickFormatter={(v) => `৳${(v / 1000).toFixed(0)}k`} />
                  <Tooltip formatter={(value: number) => formatCurrency(value)} />
                  <Area type="monotone" dataKey="inflow" stackId="1" stroke="#10b981" fill="#10b981" fillOpacity={0.2} name="Inflow" />
                  <Area type="monotone" dataKey="outflow" stackId="2" stroke="#ef4444" fill="#ef4444" fillOpacity={0.2} name="Outflow" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle className="text-base">Budget vs Actual</CardTitle></CardHeader>
          <CardContent>
            <div className="h-[280px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data.budgetVsActual}>
                  <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
                  <XAxis dataKey="category" tick={{ fontSize: 11 }} />
                  <YAxis tick={{ fontSize: 11 }} tickFormatter={(v) => `৳${(v / 1000).toFixed(0)}k`} />
                  <Tooltip formatter={(value: number) => formatCurrency(value)} />
                  <Bar dataKey="budget" fill="#94a3b8" radius={[4, 4, 0, 0]} name="Budget" />
                  <Bar dataKey="actual" fill="#10b981" radius={[4, 4, 0, 0]} name="Actual" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader><CardTitle className="text-base">Recent Transactions</CardTitle></CardHeader>
        <CardContent>
          {data.recentTransactions.length === 0 ? (
            <p className="text-sm text-muted-foreground text-center py-6">No recent transactions</p>
          ) : (
            <div className="space-y-3">
              {data.recentTransactions.map((t) => (
                <div key={t.id} className="flex items-center justify-between p-3 rounded-lg border">
                  <div className="flex items-center gap-3">
                    <div className="size-8 rounded bg-muted flex items-center justify-center">
                      <Receipt className="size-4 text-muted-foreground" />
                    </div>
                    <div>
                      <p className="text-sm font-medium">{t.description}</p>
                      <p className="text-xs text-muted-foreground">{new Date(t.date).toLocaleDateString()}</p>
                    </div>
                  </div>
                  <span className="text-sm font-semibold">{formatCurrency(t.amount)}</span>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
