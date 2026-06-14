'use client';

import { Monitor, DollarSign, Receipt, ArrowRight, CreditCard } from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, BarChart, Bar, XAxis, YAxis, CartesianGrid } from 'recharts';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { formatPrice } from '@/lib/utils-ecommerce';
import { useUIStore, type AdminSection } from '@/stores/ui-store';

interface OverviewStats {
  activeTerminals: number;
  totalTerminals: number;
  todaySales: number;
  transactionCount: number;
  avgTransaction: number;
  paymentMethods: { method: string; count: number; amount: number }[];
  terminalSales: { name: string; sales: number }[];
}

const PM_COLORS = ['#10b981', '#f59e0b', '#8b5cf6', '#ef4444'];
const PM_LABELS: Record<string, string> = { cash: 'Cash', card: 'Card', mobile_wallet: 'Mobile Wallet' };

export function PosOverview() {
  const { setAdminSection } = useUIStore();
  const [stats, setStats] = useState<OverviewStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => { fetchStats(); }, []);

  async function fetchStats() {
    setLoading(true);
    try {
      const [termRes, txnRes] = await Promise.all([
        fetch('/api/pos/terminals'),
        fetch('/api/pos/transactions'),
      ]);
      let totalTerminals = 0, activeTerminals = 0, todaySales = 0, transactionCount = 0;
      const paymentMethods: { method: string; count: number; amount: number }[] = [];
      const terminalSales: { name: string; sales: number }[] = [];

      if (termRes.ok) {
        const data = await termRes.json();
        const terminals = data.data || [];
        totalTerminals = terminals.length;
        activeTerminals = terminals.filter((t: { status: string }) => t.status === 'active').length;
        terminals.forEach((t: { name: string; sessions?: { totalSales: number }[] }) => {
          const sales = t.sessions?.reduce((a: number, s: { totalSales: number }) => a + s.totalSales, 0) || 0;
          if (sales > 0) terminalSales.push({ name: t.name, sales });
        });
      }

      if (txnRes.ok) {
        const data = await txnRes.json();
        const transactions = data.data || [];
        transactionCount = transactions.length;
        todaySales = transactions.reduce((a: number, t: { totalAmount: number }) => a + t.totalAmount, 0);
        const methodMap: Record<string, { count: number; amount: number }> = {};
        transactions.forEach((t: { paymentMethod: string; totalAmount: number }) => {
          if (!methodMap[t.paymentMethod]) methodMap[t.paymentMethod] = { count: 0, amount: 0 };
          methodMap[t.paymentMethod].count++;
          methodMap[t.paymentMethod].amount += t.totalAmount;
        });
        Object.entries(methodMap).forEach(([method, d]) => paymentMethods.push({ method, ...d }));
      }

      const avgTransaction = transactionCount > 0 ? todaySales / transactionCount : 0;
      setStats({ activeTerminals, totalTerminals, todaySales, transactionCount, avgTransaction, paymentMethods, terminalSales });
    } catch {
      setStats({ activeTerminals: 0, totalTerminals: 0, todaySales: 0, transactionCount: 0, avgTransaction: 0, paymentMethods: [], terminalSales: [] });
    } finally { setLoading(false); }
  }

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <Card key={i}><CardContent className="p-6"><Skeleton className="h-20 w-full" /></CardContent></Card>
          ))}
        </div>
        <div className="grid gap-4 lg:grid-cols-2">
          <Card><CardContent className="p-6"><Skeleton className="h-64 w-full" /></CardContent></Card>
          <Card><CardContent className="p-6"><Skeleton className="h-64 w-full" /></CardContent></Card>
        </div>
      </div>
    );
  }

  const nav = (section: AdminSection) => () => setAdminSection(section);
  const statCards = [
    { label: 'Active Terminals', value: `${stats?.activeTerminals || 0}/${stats?.totalTerminals || 0}`, icon: Monitor, color: 'emerald', onClick: nav('pos-terminals') },
    { label: "Today's Sales", value: formatPrice(stats?.todaySales || 0), icon: DollarSign, color: 'amber', onClick: nav('pos-transactions') },
    { label: 'Transactions', value: stats?.transactionCount || 0, icon: Receipt, color: 'sky', onClick: nav('pos-transactions') },
    { label: 'Avg Transaction', value: formatPrice(stats?.avgTransaction || 0), icon: CreditCard, color: 'purple', onClick: nav('pos-transactions') },
  ];
  const colorMap: Record<string, string> = { emerald: 'bg-emerald-50 dark:bg-emerald-950/30 text-emerald-600', amber: 'bg-amber-50 dark:bg-amber-950/30 text-amber-600', sky: 'bg-sky-50 dark:bg-sky-950/30 text-sky-600', purple: 'bg-purple-50 dark:bg-purple-950/30 text-purple-600' };

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {statCards.map((s, i) => (
          <Card key={i} className="cursor-pointer hover:shadow-md transition-shadow" onClick={s.onClick}>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">{s.label}</p>
                  <p className="text-2xl font-bold mt-1">{s.value}</p>
                </div>
                <div className={`flex size-10 items-center justify-center rounded-lg ${colorMap[s.color]}`}>
                  <s.icon className="size-5" />
                </div>
              </div>
              <div className="mt-2 flex items-center text-xs text-muted-foreground hover:text-emerald-600 transition-colors">
                <span>View details</span><ArrowRight className="ml-1 size-3" />
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        {/* Sales by Terminal */}
        <Card>
          <CardHeader><CardTitle className="text-base flex items-center gap-2"><Monitor className="size-4 text-emerald-600" /> Sales by Terminal</CardTitle></CardHeader>
          <CardContent>
            {stats?.terminalSales && stats.terminalSales.length > 0 ? (
              <div className="h-56">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={stats.terminalSales} layout="vertical" margin={{ left: 10 }}>
                    <CartesianGrid strokeDasharray="3 3" horizontal={false} />
                    <XAxis type="number" tickFormatter={(v: number) => `৳${(v / 1000).toFixed(0)}k`} />
                    <YAxis type="category" dataKey="name" width={100} tick={{ fontSize: 12 }} />
                    <Tooltip formatter={(v: number) => formatPrice(v)} />
                    <Bar dataKey="sales" fill="#10b981" radius={[0, 4, 4, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <div className="text-center py-10"><Monitor className="mx-auto mb-2 size-8 text-muted-foreground/50" /><p className="text-sm text-muted-foreground">No terminal sales data</p></div>
            )}
          </CardContent>
        </Card>

        {/* Payment Distribution */}
        <Card>
          <CardHeader><CardTitle className="text-base flex items-center gap-2"><CreditCard className="size-4 text-emerald-600" /> Payment Distribution</CardTitle></CardHeader>
          <CardContent>
            {stats?.paymentMethods && stats.paymentMethods.length > 0 ? (
              <div className="flex items-center gap-6">
                <div className="h-48 w-48 shrink-0">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie data={stats.paymentMethods} dataKey="amount" nameKey="method" cx="50%" cy="50%" innerRadius={40} outerRadius={70} paddingAngle={3}>
                        {stats.paymentMethods.map((_, i) => <Cell key={i} fill={PM_COLORS[i % PM_COLORS.length]} />)}
                      </Pie>
                      <Tooltip formatter={(v: number) => formatPrice(v)} />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                <div className="space-y-3 flex-1">
                  {stats.paymentMethods.map((pm, i) => (
                    <div key={i} className="flex items-center gap-2">
                      <div className="size-3 rounded-full shrink-0" style={{ backgroundColor: PM_COLORS[i % PM_COLORS.length] }} />
                      <span className="text-sm flex-1">{PM_LABELS[pm.method] || pm.method}</span>
                      <span className="text-sm font-medium">{formatPrice(pm.amount)}</span>
                      <span className="text-xs text-muted-foreground">({pm.count})</span>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="text-center py-10"><CreditCard className="mx-auto mb-2 size-8 text-muted-foreground/50" /><p className="text-sm text-muted-foreground">No payment data</p></div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
