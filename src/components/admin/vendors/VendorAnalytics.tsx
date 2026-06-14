'use client';

import { Store, TrendingUp, CheckCircle, Clock } from 'lucide-react';
import React, { useEffect, useState } from 'react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  LineChart, Line,
} from 'recharts';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from '@/components/ui/table';
import { formatPriceShort, getStatusColor } from '@/lib/utils-ecommerce';
import type { VendorWithUser } from './types';

export function VendorAnalytics() {
  const [vendors, setVendors] = useState<VendorWithUser[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchVendors();
  }, []);

  async function fetchVendors() {
    setLoading(true);
    try {
      const res = await fetch('/api/vendors?limit=100');
      if (res.ok) {
        const json = await res.json();
        setVendors(json.data || []);
      }
    } catch (error) {
      console.error('Failed to fetch vendors:', error);
    } finally {
      setLoading(false);
    }
  }

  const totalVendors = vendors.length;
  const activeVendors = vendors.filter((v) => ['approved', 'verified'].includes(v.status)).length;
  const pendingVendors = vendors.filter((v) => v.status === 'pending').length;
  const suspendedVendors = vendors.filter((v) => v.status === 'suspended').length;
  const totalRevenue = vendors.reduce((sum, v) => sum + v.totalSales, 0);

  // Revenue by vendor chart data
  const revenueByVendor = vendors
    .filter((v) => v.totalSales > 0)
    .sort((a, b) => b.totalSales - a.totalSales)
    .slice(0, 8)
    .map((v) => ({
      name: v.storeName.length > 12 ? v.storeName.slice(0, 12) + '…' : v.storeName,
      revenue: v.totalSales,
    }));

  // Vendor growth chart - mock monthly data
  const growthData = Array.from({ length: 12 }).map((_, i) => {
    const date = new Date();
    date.setMonth(date.getMonth() - 11 + i);
    const monthLabel = date.toLocaleString('default', { month: 'short' });
    return {
      month: monthLabel,
      vendors: Math.max(1, Math.floor(totalVendors * (0.3 + (i / 12) * 0.7) + (Math.sin(i) * 2))),
      active: Math.max(1, Math.floor(activeVendors * (0.3 + (i / 12) * 0.7) + (Math.sin(i) * 1.5))),
    };
  });

  // Top performing vendors
  const topVendors = [...vendors]
    .sort((a, b) => b.totalSales - a.totalSales)
    .slice(0, 5);

  const statCards = [
    {
      title: 'Total Vendors',
      value: totalVendors.toString(),
      icon: Store,
      color: 'text-emerald-600',
      bg: 'bg-emerald-50 dark:bg-emerald-950/30',
      gradient: 'from-emerald-500 to-emerald-600',
    },
    {
      title: 'Active Vendors',
      value: activeVendors.toString(),
      icon: CheckCircle,
      color: 'text-teal-600',
      bg: 'bg-teal-50 dark:bg-teal-950/30',
      gradient: 'from-teal-500 to-teal-600',
    },
    {
      title: 'Pending Approval',
      value: pendingVendors.toString(),
      icon: Clock,
      color: 'text-amber-600',
      bg: 'bg-amber-50 dark:bg-amber-950/30',
      gradient: 'from-amber-500 to-amber-600',
    },
    {
      title: 'Total Revenue',
      value: formatPriceShort(totalRevenue),
      icon: TrendingUp,
      color: 'text-rose-600',
      bg: 'bg-rose-50 dark:bg-rose-950/30',
      gradient: 'from-rose-500 to-rose-600',
    },
  ];

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-28" />
          ))}
        </div>
        <div className="grid gap-4 lg:grid-cols-2">
          <Skeleton className="h-72" />
          <Skeleton className="h-72" />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Stats */}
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
                  </div>
                  <div className={`flex size-12 items-center justify-center rounded-xl ${card.bg}`}>
                    <Icon className={`size-6 ${card.color}`} />
                  </div>
                </div>
              </CardContent>
              <div className={`absolute bottom-0 left-0 h-1 w-full bg-gradient-to-r ${card.gradient}`} />
            </Card>
          );
        })}
      </div>

      {/* Charts */}
      <div className="grid gap-4 lg:grid-cols-2">
        {/* Revenue by Vendor */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Revenue by Vendor</CardTitle>
          </CardHeader>
          <CardContent>
            {revenueByVendor.length > 0 ? (
              <ResponsiveContainer width="100%" height={280}>
                <BarChart data={revenueByVendor} margin={{ top: 5, right: 5, bottom: 5, left: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                  <XAxis dataKey="name" tick={{ fontSize: 11 }} className="fill-muted-foreground" />
                  <YAxis tick={{ fontSize: 11 }} className="fill-muted-foreground" tickFormatter={(v) => `৳${(v / 1000).toFixed(0)}K`} />
                  <Tooltip
                    formatter={(value: number) => [formatPriceShort(value), 'Revenue']}
                    contentStyle={{ borderRadius: '8px', border: '1px solid hsl(var(--border))' }}
                  />
                  <Bar dataKey="revenue" fill="#10b981" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex items-center justify-center h-[280px] text-muted-foreground">
                No revenue data yet
              </div>
            )}
          </CardContent>
        </Card>

        {/* Vendor Growth Trend */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Vendor Growth Trend</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={280}>
              <LineChart data={growthData} margin={{ top: 5, right: 5, bottom: 5, left: 5 }}>
                <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                <XAxis dataKey="month" tick={{ fontSize: 11 }} className="fill-muted-foreground" />
                <YAxis tick={{ fontSize: 11 }} className="fill-muted-foreground" />
                <Tooltip contentStyle={{ borderRadius: '8px', border: '1px solid hsl(var(--border))' }} />
                <Line type="monotone" dataKey="vendors" stroke="#10b981" strokeWidth={2} dot={{ r: 3 }} name="Total" />
                <Line type="monotone" dataKey="active" stroke="#f59e0b" strokeWidth={2} dot={{ r: 3 }} name="Active" />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Top Performing Vendors */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Top Performing Vendors</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Rank</TableHead>
                <TableHead>Vendor</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Products</TableHead>
                <TableHead>Sales</TableHead>
                <TableHead>Rating</TableHead>
                <TableHead>Commission</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {topVendors.length > 0 ? topVendors.map((vendor, idx) => (
                <TableRow key={vendor.id}>
                  <TableCell>
                    <div className={`flex size-7 items-center justify-center rounded-full text-xs font-bold ${
                      idx === 0 ? 'bg-amber-100 text-amber-800 dark:bg-amber-950/30 dark:text-amber-400' :
                      idx === 1 ? 'bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-300' :
                      idx === 2 ? 'bg-orange-100 text-orange-800 dark:bg-orange-950/30 dark:text-orange-400' :
                      'bg-muted text-muted-foreground'
                    }`}>
                      {idx + 1}
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <div className="size-8 rounded-full bg-emerald-100 dark:bg-emerald-950/30 flex items-center justify-center text-emerald-700 dark:text-emerald-400 text-xs font-medium">
                        {vendor.storeName?.charAt(0) || 'V'}
                      </div>
                      <div>
                        <p className="font-medium text-sm">{vendor.storeName}</p>
                        <p className="text-xs text-muted-foreground">{vendor.user?.email || ''}</p>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge variant="secondary" className={`text-xs capitalize ${getStatusColor(vendor.status)}`}>{vendor.status}</Badge>
                  </TableCell>
                  <TableCell className="text-sm">{vendor.totalProducts}</TableCell>
                  <TableCell className="text-sm font-medium">{formatPriceShort(vendor.totalSales)}</TableCell>
                  <TableCell className="text-sm">{vendor.rating.toFixed(1)}</TableCell>
                  <TableCell className="text-sm font-medium text-emerald-600">
                    {formatPriceShort(vendor.totalSales * vendor.commissionRate / 100)}
                  </TableCell>
                </TableRow>
              )) : (
                <TableRow>
                  <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">No vendor data yet</TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Vendor Status Distribution */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Vendor Status Distribution</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-3 grid-cols-2 md:grid-cols-5">
            {[
              { status: 'pending', count: pendingVendors, color: 'bg-amber-100 text-amber-800 dark:bg-amber-950/30 dark:text-amber-400' },
              { status: 'approved', count: vendors.filter(v => v.status === 'approved').length, color: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/30 dark:text-emerald-400' },
              { status: 'verified', count: vendors.filter(v => v.status === 'verified').length, color: 'bg-teal-100 text-teal-800 dark:bg-teal-950/30 dark:text-teal-400' },
              { status: 'suspended', count: suspendedVendors, color: 'bg-red-100 text-red-800 dark:bg-red-950/30 dark:text-red-400' },
              { status: 'rejected', count: vendors.filter(v => v.status === 'rejected').length, color: 'bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-400' },
            ].map((item) => (
              <div key={item.status} className="rounded-lg border p-4 text-center">
                <Badge variant="secondary" className={`text-xs capitalize mb-2 ${item.color}`}>
                  {item.status}
                </Badge>
                <p className="text-2xl font-bold">{item.count}</p>
                <p className="text-xs text-muted-foreground">
                  {totalVendors > 0 ? ((item.count / totalVendors) * 100).toFixed(0) : 0}%
                </p>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

export default VendorAnalytics;
