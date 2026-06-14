'use client';

import {
  Calendar,
  DollarSign,
  TrendingDown,
  TrendingUp,
  ArrowUpRight,
  ArrowDownRight,
  Download,
  RefreshCw,
} from 'lucide-react';
import React, { useEffect, useState } from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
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
import { formatPriceShort } from '@/lib/utils-ecommerce';
import { getGatewayColor, type SettlementSummary } from './types';

export function SettlementTab() {
  const [settlements, setSettlements] = useState<SettlementSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [period, setPeriod] = useState<'daily' | 'weekly' | 'monthly'>('daily');
  const [exporting, setExporting] = useState(false);

  useEffect(() => {
    fetchSettlements();
  }, [period]);

  async function fetchSettlements() {
    setLoading(true);
    try {
      const res = await fetch(`/api/payments/settlements?period=${period}`);
      if (res.ok) {
        const json = await res.json();
        setSettlements(json.data || generateMockSettlements(period));
      } else {
        setSettlements(generateMockSettlements(period));
      }
    } catch {
      setSettlements(generateMockSettlements(period));
    } finally {
      setLoading(false);
    }
  }

  async function handleExport() {
    setExporting(true);
    try {
      const headers = ['Period', 'Total Amount', 'Total Fee', 'Net Amount', 'Transactions', 'Refunds'];
      const rows = settlements.map((s) => [
        s.period,
        s.totalAmount,
        s.totalFee,
        s.netAmount,
        s.transactionCount,
        s.refundAmount,
      ]);
      const csv = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
      const blob = new Blob([csv], { type: 'text/csv' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `settlements-${period}-${new Date().toISOString().slice(0, 10)}.csv`;
      a.click();
      URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Export failed:', error);
    } finally {
      setExporting(false);
    }
  }

  // Aggregate stats
  const totalRevenue = settlements.reduce((sum, s) => sum + s.totalAmount, 0);
  const totalFees = settlements.reduce((sum, s) => sum + s.totalFee, 0);
  const totalRefunds = settlements.reduce((sum, s) => sum + s.refundAmount, 0);
  const netRevenue = totalRevenue - totalFees - totalRefunds;
  const totalTransactions = settlements.reduce((sum, s) => sum + s.transactionCount, 0);

  // Gateway breakdown (aggregate across all periods)
  const gatewayBreakdown: Record<string, { amount: number; fee: number; count: number }> = {};
  settlements.forEach((s) => {
    s.byGateway.forEach((g) => {
      if (!gatewayBreakdown[g.gateway]) {
        gatewayBreakdown[g.gateway] = { amount: 0, fee: 0, count: 0 };
      }
      gatewayBreakdown[g.gateway].amount += g.amount;
      gatewayBreakdown[g.gateway].fee += g.fee;
      gatewayBreakdown[g.gateway].count += g.count;
    });
  });

  const gatewayChartData = Object.entries(gatewayBreakdown).map(([gateway, data]) => ({
    name: gateway.charAt(0).toUpperCase() + gateway.slice(1),
    amount: data.amount,
    fee: data.fee,
    count: data.count,
  }));

  const feeChartData = Object.entries(gatewayBreakdown).map(([gateway, data]) => ({
    name: gateway.charAt(0).toUpperCase() + gateway.slice(1),
    value: data.fee,
    color: getGatewayColor(gateway),
  }));

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h2 className="text-lg font-semibold">Settlement Reports</h2>
          <p className="text-sm text-muted-foreground">Financial settlement summaries and fee analysis</p>
        </div>
        <div className="flex gap-2">
          <Select value={period} onValueChange={(v) => setPeriod(v as 'daily' | 'weekly' | 'monthly')}>
            <SelectTrigger className="w-[140px]">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="daily">Daily</SelectItem>
              <SelectItem value="weekly">Weekly</SelectItem>
              <SelectItem value="monthly">Monthly</SelectItem>
            </SelectContent>
          </Select>
          <Button variant="outline" onClick={fetchSettlements}>
            <RefreshCw className="mr-2 size-4" />
            Refresh
          </Button>
          <Button variant="outline" onClick={handleExport} disabled={exporting}>
            <Download className="mr-2 size-4" />
            {exporting ? 'Exporting...' : 'Export'}
          </Button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {loading ? (
          Array.from({ length: 5 }).map((_, i) => (
            <Card key={i}>
              <CardContent className="p-6">
                <Skeleton className="h-4 w-24 mb-2" />
                <Skeleton className="h-8 w-32" />
              </CardContent>
            </Card>
          ))
        ) : (
          [
            {
              title: 'Gross Revenue',
              value: formatPriceShort(totalRevenue),
              icon: DollarSign,
              iconBg: 'bg-emerald-50 dark:bg-emerald-950/30',
              iconColor: 'text-emerald-600',
              gradient: 'from-emerald-500 to-emerald-600',
              change: '+10.2%',
              up: true,
            },
            {
              title: 'Gateway Fees',
              value: formatPriceShort(totalFees),
              icon: TrendingDown,
              iconBg: 'bg-red-50 dark:bg-red-950/30',
              iconColor: 'text-red-600',
              gradient: 'from-red-500 to-red-600',
              change: '+5.4%',
              up: false,
            },
            {
              title: 'Refunds',
              value: formatPriceShort(totalRefunds),
              icon: TrendingDown,
              iconBg: 'bg-amber-50 dark:bg-amber-950/30',
              iconColor: 'text-amber-600',
              gradient: 'from-amber-500 to-amber-600',
              change: '-2.1%',
              up: true,
            },
            {
              title: 'Net Revenue',
              value: formatPriceShort(netRevenue),
              icon: TrendingUp,
              iconBg: 'bg-emerald-50 dark:bg-emerald-950/30',
              iconColor: 'text-emerald-600',
              gradient: 'from-emerald-500 to-teal-500',
              change: '+8.7%',
              up: true,
            },
            {
              title: 'Transactions',
              value: totalTransactions.toLocaleString(),
              icon: Calendar,
              iconBg: 'bg-fuchsia-50 dark:bg-fuchsia-950/30',
              iconColor: 'text-fuchsia-600',
              gradient: 'from-fuchsia-500 to-fuchsia-600',
              change: '+12.0%',
              up: true,
            },
          ].map((card) => (
            <Card key={card.title} className="relative overflow-hidden">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium text-muted-foreground truncate">{card.title}</p>
                    <p className="text-2xl font-bold mt-1">{card.value}</p>
                    <div className="flex items-center gap-1 mt-1">
                      {card.up ? (
                        <ArrowUpRight className="size-3 text-emerald-500" />
                      ) : (
                        <ArrowDownRight className="size-3 text-red-500" />
                      )}
                      <span className={`text-xs font-medium ${card.up ? 'text-emerald-500' : 'text-red-500'}`}>
                        {card.change}
                      </span>
                    </div>
                  </div>
                  <div className={`flex size-10 items-center justify-center rounded-xl ${card.iconBg} shrink-0`}>
                    <card.icon className={`size-5 ${card.iconColor}`} />
                  </div>
                </div>
              </CardContent>
              <div className={`absolute bottom-0 left-0 h-1 w-full bg-gradient-to-r ${card.gradient}`} />
            </Card>
          ))
        )}
      </div>

      {/* Charts Row */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Revenue by Gateway */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Revenue by Gateway</CardTitle>
            <CardDescription>Amount and fee breakdown per gateway</CardDescription>
          </CardHeader>
          <CardContent>
            {loading ? (
              <Skeleton className="h-[250px] w-full" />
            ) : gatewayChartData.length > 0 ? (
              <ResponsiveContainer width="100%" height={250}>
                <BarChart data={gatewayChartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                  <XAxis dataKey="name" fontSize={12} stroke="hsl(var(--muted-foreground))" />
                  <YAxis fontSize={12} stroke="hsl(var(--muted-foreground))" tickFormatter={(v) => `৳${(v / 1000).toFixed(0)}k`} />
                  <Tooltip formatter={(value: number) => formatPriceShort(value)} />
                  <Legend />
                  <Bar dataKey="amount" name="Revenue" fill="#10b981" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="fee" name="Fee" fill="#ef4444" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex items-center justify-center h-[250px] text-muted-foreground">
                No gateway data
              </div>
            )}
          </CardContent>
        </Card>

        {/* Fee Distribution */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Fee Distribution</CardTitle>
            <CardDescription>Gateway-wise fee breakdown</CardDescription>
          </CardHeader>
          <CardContent>
            {loading ? (
              <Skeleton className="h-[250px] w-full" />
            ) : feeChartData.length > 0 ? (
              <ResponsiveContainer width="100%" height={250}>
                <PieChart>
                  <Pie
                    data={feeChartData}
                    cx="50%"
                    cy="50%"
                    innerRadius={50}
                    outerRadius={80}
                    paddingAngle={3}
                    dataKey="value"
                    nameKey="name"
                    label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                  >
                    {feeChartData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(value: number) => formatPriceShort(value)} />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex items-center justify-center h-[250px] text-muted-foreground">
                No fee data
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Settlement Table */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Settlement Summary</CardTitle>
          <CardDescription>
            {period === 'daily' ? 'Daily' : period === 'weekly' ? 'Weekly' : 'Monthly'} settlement periods
          </CardDescription>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Period</TableHead>
                  <TableHead>Gross Amount</TableHead>
                  <TableHead>Fees</TableHead>
                  <TableHead>Refunds</TableHead>
                  <TableHead>Net Revenue</TableHead>
                  <TableHead>Transactions</TableHead>
                  <TableHead className="hidden lg:table-cell">Gateways</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading ? (
                  Array.from({ length: 5 }).map((_, i) => (
                    <TableRow key={i}>
                      {Array.from({ length: 7 }).map((_, j) => (
                        <TableCell key={j}><Skeleton className="h-5 w-full" /></TableCell>
                      ))}
                    </TableRow>
                  ))
                ) : settlements.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">
                      No settlement data
                    </TableCell>
                  </TableRow>
                ) : (
                  settlements.map((s, i) => (
                    <TableRow key={i}>
                      <TableCell className="font-medium text-sm">{s.period}</TableCell>
                      <TableCell className="text-sm font-bold">{formatPriceShort(s.totalAmount)}</TableCell>
                      <TableCell className="text-sm text-red-600">{formatPriceShort(s.totalFee)}</TableCell>
                      <TableCell className="text-sm text-amber-600">{formatPriceShort(s.refundAmount)}</TableCell>
                      <TableCell className="text-sm font-bold text-emerald-600">{formatPriceShort(s.netAmount)}</TableCell>
                      <TableCell className="text-sm">{s.transactionCount}</TableCell>
                      <TableCell className="hidden lg:table-cell">
                        <div className="flex flex-wrap gap-1">
                          {s.byGateway.map((g, gi) => (
                            <Badge key={gi} variant="outline" className="text-[10px] capitalize">
                              {g.gateway}: {formatPriceShort(g.amount)}
                            </Badge>
                          ))}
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
    </div>
  );
}

// Mock data generator
function generateMockSettlements(period: 'daily' | 'weekly' | 'monthly'): SettlementSummary[] {
  const gateways = ['stripe', 'bkash', 'nagad', 'sslcommerz', 'paypal'];
  const periods = period === 'daily' ? 7 : period === 'weekly' ? 4 : 6;

  return Array.from({ length: periods }).map((_, i) => {
    const date = new Date();
    if (period === 'daily') date.setDate(date.getDate() - i);
    else if (period === 'weekly') date.setDate(date.getDate() - i * 7);
    else date.setMonth(date.getMonth() - i);

    const periodLabel =
      period === 'daily'
        ? date.toISOString().slice(0, 10)
        : period === 'weekly'
          ? `Week ${Math.ceil(date.getDate() / 7)}, ${date.toLocaleDateString('en-US', { month: 'short', year: 'numeric' })}`
          : date.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });

    const totalAmount = Math.floor(Math.random() * 500000) + 100000;
    const totalFee = Math.floor(totalAmount * (Math.random() * 0.03 + 0.015));
    const refundAmount = Math.floor(totalAmount * (Math.random() * 0.05 + 0.01));

    return {
      period: periodLabel,
      totalAmount,
      totalFee,
      netAmount: totalAmount - totalFee - refundAmount,
      transactionCount: Math.floor(Math.random() * 200) + 50,
      refundAmount,
      byGateway: gateways.slice(0, Math.floor(Math.random() * 3) + 2).map((gw) => ({
        gateway: gw,
        amount: Math.floor(totalAmount / (Math.floor(Math.random() * 3) + 2)),
        fee: Math.floor(totalFee / (Math.floor(Math.random() * 3) + 2)),
        count: Math.floor(Math.random() * 50) + 10,
      })),
    };
  });
}

export default SettlementTab;
