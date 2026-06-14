'use client';

import {
  DollarSign,
  Wallet,
  TrendingUp,
  ArrowDownCircle,
  Clock,
  CheckCircle,
  AlertCircle,
  Info,
} from 'lucide-react';
import React, { useEffect, useState } from 'react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Separator } from '@/components/ui/separator';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { formatPriceShort, formatDate, formatDateTime, getStatusColor } from '@/lib/utils-ecommerce';
import { useAuthStore } from '@/stores/auth-store';
import { useUIStore } from '@/stores/ui-store';

interface EarningsData {
  totalEarnings: number;
  totalWithdrawn: number;
  totalPending: number;
  available: number;
  balance: number;
  commissionRate: number;
}

interface EarningsBreakdownItem {
  month: string;
  earnings: number;
  orders: number;
}

function StatCardSkeleton() {
  return (
    <Card>
      <CardContent className="p-6">
        <div className="flex items-center justify-between">
          <div className="space-y-2">
            <Skeleton className="h-4 w-24" />
            <Skeleton className="h-8 w-32" />
          </div>
          <Skeleton className="size-12 rounded-xl" />
        </div>
      </CardContent>
    </Card>
  );
}

export function VendorEarnings() {
  const [earnings, setEarnings] = useState<EarningsData | null>(null);
  const [monthlyEarnings, setMonthlyEarnings] = useState<EarningsBreakdownItem[]>([]);
  const [loading, setLoading] = useState(true);
  const { user } = useAuthStore();
  const { setVendorSection } = useUIStore();
  const vendorId = user?.vendorProfile?.id;

  useEffect(() => {
    async function fetchData() {
      if (!vendorId) return;
      try {
        const [earningsRes, analyticsRes] = await Promise.all([
          fetch(`/api/vendors/${vendorId}/earnings`),
          fetch(`/api/vendors/${vendorId}/analytics`),
        ]);

        if (earningsRes.ok) {
          const json = await earningsRes.json();
          setEarnings(json.data);
        }

        if (analyticsRes.ok) {
          const json = await analyticsRes.json();
          setMonthlyEarnings(json.data?.monthlyEarnings || []);
        }
      } catch (error) {
        console.error('Failed to fetch earnings:', error);
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, [vendorId]);

  if (loading) {
    return (
      <div className="p-4 lg:p-6 space-y-6">
        <div>
          <Skeleton className="h-8 w-48 mb-1" />
          <Skeleton className="h-4 w-72" />
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCardSkeleton />
          <StatCardSkeleton />
          <StatCardSkeleton />
          <StatCardSkeleton />
        </div>
      </div>
    );
  }

  if (!earnings) {
    return (
      <div className="flex flex-1 items-center justify-center p-8">
        <div className="text-center">
          <h2 className="mb-2 text-xl font-semibold">Failed to load earnings</h2>
          <p className="text-muted-foreground">Please try refreshing the page.</p>
        </div>
      </div>
    );
  }

  const statCards = [
    {
      title: 'Total Earnings',
      value: formatPriceShort(earnings.totalEarnings),
      description: 'All-time earnings after commission',
      icon: DollarSign,
      gradient: 'from-amber-500 to-amber-600',
      bgLight: 'bg-amber-50 dark:bg-amber-950/30',
      textColor: 'text-amber-600',
    },
    {
      title: 'Available Balance',
      value: formatPriceShort(earnings.available),
      description: 'Ready for withdrawal',
      icon: Wallet,
      gradient: 'from-emerald-500 to-emerald-600',
      bgLight: 'bg-emerald-50 dark:bg-emerald-950/30',
      textColor: 'text-emerald-600',
    },
    {
      title: 'Pending Clearance',
      value: formatPriceShort(earnings.totalPending),
      description: 'Being processed',
      icon: Clock,
      gradient: 'from-orange-500 to-orange-600',
      bgLight: 'bg-orange-50 dark:bg-orange-950/30',
      textColor: 'text-orange-600',
    },
    {
      title: 'Total Withdrawn',
      value: formatPriceShort(earnings.totalWithdrawn),
      description: 'Successfully withdrawn',
      icon: ArrowDownCircle,
      gradient: 'from-teal-500 to-teal-600',
      bgLight: 'bg-teal-50 dark:bg-teal-950/30',
      textColor: 'text-teal-600',
    },
  ];

  const balancePercent = earnings.totalEarnings > 0
    ? Math.round((earnings.available / earnings.totalEarnings) * 100)
    : 0;

  return (
    <div className="p-4 lg:p-6 space-y-6">
      {/* Page Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Earnings</h1>
          <p className="text-muted-foreground">
            Track your earnings and manage withdrawals.
          </p>
        </div>
        <Button
          className="bg-amber-600 hover:bg-amber-700 text-white"
          onClick={() => setVendorSection('withdrawals')}
        >
          <ArrowDownCircle className="mr-2 size-4" />
          Request Withdrawal
        </Button>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {statCards.map((card) => {
          const Icon = card.icon;
          return (
            <Card key={card.title} className="relative overflow-hidden">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div className="space-y-2">
                    <p className="text-sm font-medium text-muted-foreground">{card.title}</p>
                    <p className="text-2xl font-bold">{card.value}</p>
                    <p className="text-xs text-muted-foreground">{card.description}</p>
                  </div>
                  <div className={`flex size-12 items-center justify-center rounded-xl ${card.bgLight}`}>
                    <Icon className={`size-6 ${card.textColor}`} />
                  </div>
                </div>
              </CardContent>
              <div className={`absolute bottom-0 left-0 h-1 w-full bg-gradient-to-r ${card.gradient}`} />
            </Card>
          );
        })}
      </div>

      {/* Balance Overview */}
      <Card className="border-amber-200 bg-gradient-to-r from-amber-50 to-orange-50 dark:from-amber-950/20 dark:to-orange-950/20 dark:border-amber-800">
        <CardContent className="p-6">
          <div className="flex flex-col lg:flex-row lg:items-center gap-6">
            <div className="flex-1">
              <h3 className="text-lg font-semibold text-amber-900 dark:text-amber-200">Balance Overview</h3>
              <p className="text-sm text-amber-700 dark:text-amber-400 mb-4">
                Current balance: <span className="font-bold text-lg">{formatPriceShort(earnings.balance)}</span>
              </p>
              <div className="space-y-3">
                <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-amber-700 dark:text-amber-400">Available for withdrawal</span>
                    <span className="font-semibold text-amber-900 dark:text-amber-200">{balancePercent}%</span>
                  </div>
                  <Progress value={balancePercent} className="h-3" />
                </div>
              </div>
            </div>
            <div className="flex flex-col gap-2">
              <Button
                className="bg-amber-600 hover:bg-amber-700 text-white"
                onClick={() => setVendorSection('withdrawals')}
              >
                <ArrowDownCircle className="mr-2 size-4" />
                Withdraw ৳{earnings.available.toLocaleString()}
              </Button>
              <Button
                variant="outline"
                className="border-amber-300 text-amber-700 hover:bg-amber-100 dark:border-amber-700 dark:text-amber-400 dark:hover:bg-amber-950/30"
                onClick={() => setVendorSection('analytics')}
              >
                <TrendingUp className="mr-2 size-4" />
                View Analytics
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Earnings Chart */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Earnings Over Time</CardTitle>
          <CardDescription>Monthly earnings trend (after commission)</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={monthlyEarnings}>
                <defs>
                  <linearGradient id="earningsAreaGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                <XAxis dataKey="month" className="text-xs" tick={{ fill: 'hsl(var(--muted-foreground))' }} />
                <YAxis
                  className="text-xs"
                  tick={{ fill: 'hsl(var(--muted-foreground))' }}
                  tickFormatter={(v: number) => `৳${(v / 1000).toFixed(0)}k`}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'hsl(var(--card))',
                    border: '1px solid hsl(var(--border))',
                    borderRadius: '8px',
                    fontSize: '12px',
                  }}
                  formatter={(value: number, name: string) => [
                    formatPriceShort(value),
                    name === 'earnings' ? 'Earnings' : 'Orders',
                  ]}
                />
                <Area
                  type="monotone"
                  dataKey="earnings"
                  stroke="#10b981"
                  strokeWidth={2}
                  fill="url(#earningsAreaGrad)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>

      {/* Commission Info + Monthly Breakdown */}
      <div className="grid gap-4 lg:grid-cols-3">
        {/* Commission Info */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <Info className="size-4 text-amber-500" />
              Commission Details
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="p-4 rounded-lg bg-amber-50 dark:bg-amber-950/30">
              <div className="text-center">
                <p className="text-sm text-amber-700 dark:text-amber-400">Your Commission Rate</p>
                <p className="text-4xl font-bold text-amber-600 mt-1">{earnings.commissionRate}%</p>
                <p className="text-xs text-amber-600 dark:text-amber-500 mt-1">
                  You earn {earnings.commissionRate}% of each sale
                </p>
              </div>
            </div>
            <Separator />
            <div className="space-y-3">
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">Total Revenue</span>
                <span className="font-medium">{formatPriceShort(earnings.totalEarnings / (earnings.commissionRate / 100))}</span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">Platform Commission</span>
                <span className="font-medium text-red-600">
                  -{formatPriceShort(earnings.totalEarnings / (earnings.commissionRate / 100) - earnings.totalEarnings)}
                </span>
              </div>
              <Separator />
              <div className="flex items-center justify-between text-sm font-semibold">
                <span>Your Earnings</span>
                <span className="text-emerald-600">{formatPriceShort(earnings.totalEarnings)}</span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Monthly Breakdown Table */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="text-base">Monthly Breakdown</CardTitle>
            <CardDescription>Earnings by month</CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Month</TableHead>
                  <TableHead>Orders</TableHead>
                  <TableHead>Earnings</TableHead>
                  <TableHead>Trend</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {monthlyEarnings.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={4} className="text-center py-8 text-muted-foreground">
                      No earnings data yet
                    </TableCell>
                  </TableRow>
                ) : (
                  monthlyEarnings.slice().reverse().slice(0, 12).map((item, index) => {
                    const prevEarning = monthlyEarnings.slice().reverse()[index + 1]?.earnings || 0;
                    const change = prevEarning > 0
                      ? Math.round(((item.earnings - prevEarning) / prevEarning) * 100)
                      : 0;
                    return (
                      <TableRow key={item.month}>
                        <TableCell className="font-medium text-sm">{item.month}</TableCell>
                        <TableCell className="text-sm">{item.orders}</TableCell>
                        <TableCell className="font-medium text-sm">
                          {formatPriceShort(item.earnings)}
                        </TableCell>
                        <TableCell>
                          {change !== 0 ? (
                            <Badge
                              variant="secondary"
                              className={`text-xs ${
                                change > 0
                                  ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/30 dark:text-emerald-400'
                                  : 'bg-red-100 text-red-700 dark:bg-red-950/30 dark:text-red-400'
                              }`}
                            >
                              {change > 0 ? '+' : ''}{change}%
                            </Badge>
                          ) : (
                            <span className="text-xs text-muted-foreground">-</span>
                          )}
                        </TableCell>
                      </TableRow>
                    );
                  })
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

export default VendorEarnings;
