'use client';

import {
  Trophy,
  TrendingUp,
  BarChart3,
} from 'lucide-react';
import React, { useState, useEffect } from 'react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
} from 'recharts';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from '@/components/ui/table';
import { formatPriceShort } from '@/lib/utils-ecommerce';

interface TopSpender {
  id: string;
  name: string | null;
  email: string;
  avatar: string | null;
  totalSpent: number;
  ordersCount: number;
}

interface PurchaseHistoryData {
  topSpenders: TopSpender[];
  orderFrequency: Array<{ range: string; count: number }>;
  ltvDistribution: Array<{ range: string; count: number }>;
  customerGrowth: Array<{ month: string; total: number; new: number }>;
}

export function PurchaseHistory() {
  const [data, setData] = useState<PurchaseHistoryData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await fetch('/api/admin/customers/analytics');
        const json = await res.json();
        setData({
          topSpenders: json.topSpenders || [],
          orderFrequency: json.orderFrequency || [],
          ltvDistribution: json.ltvDistribution || [],
          customerGrowth: json.customerGrowth || [],
        });
      } catch (err) {
        console.error('Error fetching purchase history:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const getInitials = (name: string | null) => {
    if (!name) return '?';
    return name.split(' ').map((n) => n[0]).join('').toUpperCase().slice(0, 2);
  };

  if (loading) {
    return (
      <div className="space-y-4">
        <div className="grid gap-4 lg:grid-cols-2">
          <Skeleton className="h-80" />
          <Skeleton className="h-80" />
        </div>
        <Skeleton className="h-64" />
      </div>
    );
  }

  if (!data) return null;

  return (
    <div className="space-y-6">
      {/* Charts Row */}
      <div className="grid gap-4 lg:grid-cols-2">
        {/* Purchase Frequency */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base flex items-center gap-2">
              <BarChart3 className="size-4 text-emerald-600" /> Purchase Frequency
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={data.orderFrequency}>
                <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                <XAxis dataKey="range" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip
                  contentStyle={{ borderRadius: '8px', border: '1px solid hsl(var(--border))' }}
                  formatter={(value: number) => [`${value} customers`, 'Count']}
                />
                <Bar dataKey="count" fill="#10b981" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Lifetime Value Distribution */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base flex items-center gap-2">
              <TrendingUp className="size-4 text-emerald-600" /> Lifetime Value Distribution
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={data.ltvDistribution}>
                <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                <XAxis dataKey="range" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip
                  contentStyle={{ borderRadius: '8px', border: '1px solid hsl(var(--border))' }}
                  formatter={(value: number) => [`${value} customers`, 'Count']}
                />
                <Bar dataKey="count" fill="#f59e0b" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Top Spenders Table */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-base flex items-center gap-2">
            <Trophy className="size-4 text-amber-600" /> Top Spenders
          </CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          {data.topSpenders.length === 0 ? (
            <p className="text-center text-muted-foreground py-8">No spending data yet</p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Rank</TableHead>
                  <TableHead>Customer</TableHead>
                  <TableHead>Orders</TableHead>
                  <TableHead>Total Spent</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {data.topSpenders.map((spender, idx) => (
                  <TableRow key={spender.id}>
                    <TableCell>
                      {idx < 3 ? (
                        <Badge className={`text-xs ${
                          idx === 0 ? 'bg-amber-100 text-amber-700 dark:bg-amber-950/30 dark:text-amber-400' :
                          idx === 1 ? 'bg-gray-200 text-gray-700 dark:bg-gray-800 dark:text-gray-300' :
                          'bg-orange-100 text-orange-700 dark:bg-orange-950/30 dark:text-orange-400'
                        }`}>
                          #{idx + 1}
                        </Badge>
                      ) : (
                        <span className="text-sm text-muted-foreground">#{idx + 1}</span>
                      )}
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <Avatar className="size-8">
                          <AvatarFallback className="bg-emerald-100 dark:bg-emerald-950/30 text-emerald-700 dark:text-emerald-400 text-xs">
                            {getInitials(spender.name)}
                          </AvatarFallback>
                        </Avatar>
                        <div>
                          <p className="text-sm font-medium">{spender.name || 'N/A'}</p>
                          <p className="text-xs text-muted-foreground">{spender.email}</p>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="text-sm">{spender.ordersCount}</TableCell>
                    <TableCell className="text-sm font-medium">{formatPriceShort(spender.totalSpent)}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

export default PurchaseHistory;
