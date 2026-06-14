'use client';

import {
  Package,
  Truck,
  CheckCircle2,
  XCircle,
  Clock,
} from 'lucide-react';
import React, { useEffect, useState } from 'react';
import {
  PieChart, Pie, Cell, LineChart, Line, BarChart, Bar,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend,
} from 'recharts';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { formatPriceShort } from '@/lib/utils-ecommerce';

interface AnalyticsData {
  summary: {
    totalShipments: number;
    inTransit: number;
    delivered: number;
    failed: number;
    avgDeliveryDays: number;
  };
  byCourier: { name: string; value: number; color: string }[];
  performanceTrend: { date: string; delivered: number; failed: number; avgDays: number }[];
  regionalDistribution: { region: string; shipments: number; delivered: number }[];
}

const MOCK_DATA: AnalyticsData = {
  summary: {
    totalShipments: 1284,
    inTransit: 156,
    delivered: 1048,
    failed: 38,
    avgDeliveryDays: 2.8,
  },
  byCourier: [
    { name: 'Pathao', value: 486, color: '#10b981' },
    { name: 'RedX', value: 378, color: '#f59e0b' },
    { name: 'SteadFast', value: 312, color: '#8b5cf6' },
    { name: 'Manual', value: 108, color: '#6b7280' },
  ],
  performanceTrend: [
    { date: 'Jan', delivered: 142, failed: 5, avgDays: 3.1 },
    { date: 'Feb', delivered: 156, failed: 8, avgDays: 2.9 },
    { date: 'Mar', delivered: 178, failed: 4, avgDays: 2.7 },
    { date: 'Apr', delivered: 165, failed: 6, avgDays: 2.8 },
    { date: 'May', delivered: 198, failed: 7, avgDays: 2.6 },
    { date: 'Jun', delivered: 209, failed: 8, avgDays: 2.5 },
  ],
  regionalDistribution: [
    { region: 'Dhaka', shipments: 648, delivered: 542 },
    { region: 'Chittagong', shipments: 198, delivered: 162 },
    { region: 'Sylhet', shipments: 124, delivered: 102 },
    { region: 'Rajshahi', shipments: 108, delivered: 86 },
    { region: 'Khulna', shipments: 96, delivered: 78 },
    { region: 'Barisal', shipments: 62, delivered: 48 },
    { region: 'Rangpur', shipments: 32, delivered: 22 },
    { region: 'Mymensingh', shipments: 16, delivered: 8 },
  ],
};

function SummaryCardSkeleton() {
  return (
    <Card className="relative overflow-hidden">
      <CardContent className="p-6">
        <div className="flex items-center justify-between">
          <div className="space-y-2">
            <Skeleton className="h-4 w-24" />
            <Skeleton className="h-8 w-16" />
          </div>
          <Skeleton className="size-12 rounded-xl" />
        </div>
      </CardContent>
    </Card>
  );
}

export function ShippingAnalytics() {
  const [data, setData] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => {
      setData(MOCK_DATA);
      setLoading(false);
    }, 600);
    return () => clearTimeout(timer);
  }, []);

  if (loading || !data) {
    return (
      <div className="space-y-6">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {Array.from({ length: 5 }).map((_, i) => (
            <SummaryCardSkeleton key={i} />
          ))}
        </div>
        <div className="grid gap-6 lg:grid-cols-2">
          <Card><CardContent className="p-6"><Skeleton className="h-64 w-full" /></CardContent></Card>
          <Card><CardContent className="p-6"><Skeleton className="h-64 w-full" /></CardContent></Card>
        </div>
        <Card><CardContent className="p-6"><Skeleton className="h-64 w-full" /></CardContent></Card>
      </div>
    );
  }

  const summaryCards = [
    {
      label: 'Total Shipments',
      value: data.summary.totalShipments.toLocaleString(),
      icon: Package,
      color: 'emerald',
      bgClass: 'bg-emerald-50 dark:bg-emerald-950/30',
      iconClass: 'text-emerald-600',
      barClass: 'from-emerald-500 to-emerald-600',
    },
    {
      label: 'In Transit',
      value: data.summary.inTransit.toString(),
      icon: Truck,
      color: 'blue',
      bgClass: 'bg-blue-50 dark:bg-blue-950/30',
      iconClass: 'text-blue-600',
      barClass: 'from-blue-500 to-blue-600',
    },
    {
      label: 'Delivered',
      value: data.summary.delivered.toLocaleString(),
      icon: CheckCircle2,
      color: 'emerald',
      bgClass: 'bg-emerald-50 dark:bg-emerald-950/30',
      iconClass: 'text-emerald-600',
      barClass: 'from-emerald-500 to-emerald-600',
    },
    {
      label: 'Failed',
      value: data.summary.failed.toString(),
      icon: XCircle,
      color: 'red',
      bgClass: 'bg-red-50 dark:bg-red-950/30',
      iconClass: 'text-red-600',
      barClass: 'from-red-500 to-red-600',
    },
    {
      label: 'Avg Delivery',
      value: `${data.summary.avgDeliveryDays} days`,
      icon: Clock,
      color: 'amber',
      bgClass: 'bg-amber-50 dark:bg-amber-950/30',
      iconClass: 'text-amber-600',
      barClass: 'from-amber-500 to-amber-600',
    },
  ];

  return (
    <div className="space-y-6">
      {/* Summary Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {summaryCards.map((card) => (
          <Card key={card.label} className="relative overflow-hidden">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">{card.label}</p>
                  <p className="text-2xl font-bold">{card.value}</p>
                </div>
                <div className={`flex size-12 items-center justify-center rounded-xl ${card.bgClass}`}>
                  <card.icon className={`size-6 ${card.iconClass}`} />
                </div>
              </div>
            </CardContent>
            <div className={`absolute bottom-0 left-0 h-1 w-full bg-gradient-to-r ${card.barClass}`} />
          </Card>
        ))}
      </div>

      {/* Charts Row */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Shipments by Courier - Pie */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Shipments by Courier</CardTitle>
            <CardDescription>Distribution across delivery partners</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={data.byCourier}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={90}
                    paddingAngle={4}
                    dataKey="value"
                  >
                    {data.byCourier.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    formatter={(value: number) => [value.toLocaleString(), 'Shipments']}
                    contentStyle={{
                      borderRadius: '8px',
                      border: '1px solid hsl(var(--border))',
                      backgroundColor: 'hsl(var(--popover))',
                      color: 'hsl(var(--popover-foreground))',
                    }}
                  />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* Delivery Performance Trend - Line */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Delivery Performance</CardTitle>
            <CardDescription>Monthly delivery trend and avg delivery time</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={data.performanceTrend}>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                  <XAxis dataKey="date" className="text-xs" tick={{ fill: 'hsl(var(--muted-foreground))' }} />
                  <YAxis className="text-xs" tick={{ fill: 'hsl(var(--muted-foreground))' }} />
                  <Tooltip
                    contentStyle={{
                      borderRadius: '8px',
                      border: '1px solid hsl(var(--border))',
                      backgroundColor: 'hsl(var(--popover))',
                      color: 'hsl(var(--popover-foreground))',
                    }}
                  />
                  <Legend />
                  <Line type="monotone" dataKey="delivered" stroke="#10b981" strokeWidth={2} dot={{ fill: '#10b981' }} name="Delivered" />
                  <Line type="monotone" dataKey="failed" stroke="#ef4444" strokeWidth={2} dot={{ fill: '#ef4444' }} name="Failed" />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Regional Distribution - Bar */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Regional Distribution</CardTitle>
          <CardDescription>Shipments and deliveries by division</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.regionalDistribution}>
                <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                <XAxis dataKey="region" className="text-xs" tick={{ fill: 'hsl(var(--muted-foreground))' }} />
                <YAxis className="text-xs" tick={{ fill: 'hsl(var(--muted-foreground))' }} />
                <Tooltip
                  contentStyle={{
                    borderRadius: '8px',
                    border: '1px solid hsl(var(--border))',
                    backgroundColor: 'hsl(var(--popover))',
                    color: 'hsl(var(--popover-foreground))',
                  }}
                />
                <Legend />
                <Bar dataKey="shipments" fill="#10b981" radius={[4, 4, 0, 0]} name="Shipments" />
                <Bar dataKey="delivered" fill="#6ee7b7" radius={[4, 4, 0, 0]} name="Delivered" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

export default ShippingAnalytics;
