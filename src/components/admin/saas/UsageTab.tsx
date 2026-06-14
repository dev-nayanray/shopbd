'use client';

import { AlertTriangle } from 'lucide-react';
import React from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Progress } from '@/components/ui/progress';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { formatPriceShort } from '@/lib/utils-ecommerce';
import type { UsageMetricItem } from './types';

interface UsageTabProps {
  usageData: UsageMetricItem[];
  loading: boolean;
}

const USAGE_CHART_DATA = [
  { metric: 'API Calls', used: 75000, limit: 100000 },
  { metric: 'Storage (MB)', used: 3200, limit: 5000 },
  { metric: 'Bandwidth (MB)', used: 8500, limit: 10000 },
  { metric: 'Users', used: 45, limit: 50 },
];

export default function UsageTab({ usageData, loading }: UsageTabProps) {
  const getUsageColor = (used: number, limit: number) => {
    const pct = (used / limit) * 100;
    if (pct >= 90) return 'text-red-600';
    if (pct >= 75) return 'text-amber-600';
    return 'text-emerald-600';
  };

  const getProgressColor = (used: number, limit: number) => {
    const pct = (used / limit) * 100;
    if (pct >= 90) return '[&>div]:bg-red-500';
    if (pct >= 75) return '[&>div]:bg-amber-500';
    return '[&>div]:bg-emerald-500';
  };

  return (
    <div className="space-y-6">
      {/* Overage Alerts */}
      {usageData.some(u => {
        const m = u.metrics;
        return (m.apiCalls / m.apiLimit) > 0.8 || (m.storage / m.storageLimit) > 0.8 || (m.bandwidth / m.bandwidthLimit) > 0.8;
      }) && (
        <Card className="border-amber-200 bg-amber-50 dark:bg-amber-950/20 dark:border-amber-900">
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-amber-600" />
              <div>
                <p className="font-medium text-amber-800 dark:text-amber-400">Usage Alerts</p>
                <p className="text-sm text-amber-700 dark:text-amber-500">Some tenants are approaching their usage limits</p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Usage Metrics per Tenant */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Usage Metrics per Tenant</CardTitle>
          <CardDescription>Resource consumption across tenants</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto max-h-96 overflow-y-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Tenant</TableHead>
                  <TableHead>API Calls</TableHead>
                  <TableHead>Storage</TableHead>
                  <TableHead>Bandwidth</TableHead>
                  <TableHead>Users</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {usageData.map((tenant) => (
                  <TableRow key={tenant.tenantId}>
                    <TableCell className="font-medium">{tenant.tenantName}</TableCell>
                    <TableCell>
                      <div className="space-y-1">
                        <div className="flex justify-between text-xs">
                          <span>{tenant.metrics.apiCalls.toLocaleString()}</span>
                          <span className="text-muted-foreground">/ {tenant.metrics.apiLimit.toLocaleString()}</span>
                        </div>
                        <Progress value={(tenant.metrics.apiCalls / tenant.metrics.apiLimit) * 100} className={`h-2 ${getProgressColor(tenant.metrics.apiCalls, tenant.metrics.apiLimit)}`} />
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="space-y-1">
                        <div className="flex justify-between text-xs">
                          <span>{tenant.metrics.storage} MB</span>
                          <span className="text-muted-foreground">/ {tenant.metrics.storageLimit} MB</span>
                        </div>
                        <Progress value={(tenant.metrics.storage / tenant.metrics.storageLimit) * 100} className={`h-2 ${getProgressColor(tenant.metrics.storage, tenant.metrics.storageLimit)}`} />
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="space-y-1">
                        <div className="flex justify-between text-xs">
                          <span>{tenant.metrics.bandwidth} MB</span>
                          <span className="text-muted-foreground">/ {tenant.metrics.bandwidthLimit} MB</span>
                        </div>
                        <Progress value={(tenant.metrics.bandwidth / tenant.metrics.bandwidthLimit) * 100} className={`h-2 ${getProgressColor(tenant.metrics.bandwidth, tenant.metrics.bandwidthLimit)}`} />
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="space-y-1">
                        <div className="flex justify-between text-xs">
                          <span>{tenant.metrics.users}</span>
                          <span className="text-muted-foreground">/ {tenant.metrics.usersLimit}</span>
                        </div>
                        <Progress value={(tenant.metrics.users / tenant.metrics.usersLimit) * 100} className={`h-2 ${getProgressColor(tenant.metrics.users, tenant.metrics.usersLimit)}`} />
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {/* Usage Charts */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Platform Usage Overview</CardTitle>
          <CardDescription>Aggregate usage across all tenants</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={USAGE_CHART_DATA}>
                <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                <XAxis dataKey="metric" tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }} />
                <YAxis tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }} />
                <Tooltip contentStyle={{ backgroundColor: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: '8px', fontSize: '12px' }} />
                <Bar dataKey="used" fill="#10b981" radius={[4, 4, 0, 0]} name="Used" />
                <Bar dataKey="limit" fill="#e5e7eb" radius={[4, 4, 0, 0]} name="Limit" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>

      {/* Usage Limits Configuration */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Usage Limits Configuration</CardTitle>
          <CardDescription>Set default limits for new tenants</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label>API Calls Limit</Label>
              <Input type="number" defaultValue={100000} />
            </div>
            <div className="space-y-2">
              <Label>Storage Limit (MB)</Label>
              <Input type="number" defaultValue={5000} />
            </div>
            <div className="space-y-2">
              <Label>Bandwidth Limit (MB)</Label>
              <Input type="number" defaultValue={10000} />
            </div>
            <div className="space-y-2">
              <Label>Users Limit</Label>
              <Input type="number" defaultValue={50} />
            </div>
          </div>
          <Button className="mt-4 bg-emerald-600 hover:bg-emerald-700">Save Configuration</Button>
        </CardContent>
      </Card>
    </div>
  );
}
