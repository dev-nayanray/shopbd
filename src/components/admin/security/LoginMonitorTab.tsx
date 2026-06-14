'use client';

import {
  User,
  Globe,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Clock,
  Search,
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
} from 'recharts';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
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
import { formatDateTime } from '@/lib/utils-ecommerce';
import type { AuditLog } from './types';

export function LoginMonitorTab() {
  const [loginLogs, setLoginLogs] = useState<AuditLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const limit = 15;

  useEffect(() => {
    fetchLoginLogs();
  }, [page, statusFilter]);

  async function fetchLoginLogs() {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        page: page.toString(),
        limit: limit.toString(),
        action: statusFilter === 'failed' ? 'login_failed' : 'login',
      });
      const res = await fetch(`/api/admin/audit-logs?${params}`);
      if (res.ok) {
        const json = await res.json();
        const data = json.data || [];
        setLoginLogs(data);
        setTotal(json.pagination?.total || 0);
      }
    } catch (error) {
      console.error('Failed to fetch login logs:', error);
    } finally {
      setLoading(false);
    }
  }

  const totalPages = Math.ceil(total / limit);
  const successfulLogins = loginLogs.filter((l) => l.action === 'login');
  const failedLogins = loginLogs.filter((l) => l.action !== 'login');

  // Generate trend data from logs
  const trendData: { hour: string; success: number; failed: number }[] = [];
  const now = new Date();
  for (let i = 23; i >= 0; i--) {
    const hour = new Date(now.getTime() - i * 3600000);
    const hourStr = hour.getHours().toString().padStart(2, '0') + ':00';
    const hourLogs = loginLogs.filter((l) => {
      const logDate = new Date(l.createdAt);
      return logDate.getHours() === hour.getHours();
    });
    trendData.push({
      hour: hourStr,
      success: hourLogs.filter((l) => l.action === 'login').length,
      failed: hourLogs.filter((l) => l.action !== 'login').length,
    });
  }

  // Detect suspicious activity
  const ipCounts: Record<string, number> = {};
  failedLogins.forEach((l) => {
    if (l.ip) ipCounts[l.ip] = (ipCounts[l.ip] || 0) + 1;
  });
  const suspiciousIps = Object.entries(ipCounts)
    .filter(([, count]) => count >= 3)
    .map(([ip, count]) => ({ ip, count }));

  const filteredLogs = loginLogs.filter(
    (l) => !search || (l.user?.name || '').toLowerCase().includes(search.toLowerCase()) || (l.ip || '').includes(search)
  );

  function parseUserAgent(ua: string | null): { device: string; browser: string } {
    if (!ua) return { device: 'Unknown', browser: 'Unknown' };
    const device = /Mobile|Android|iPhone/.test(ua) ? 'Mobile' : /iPad/.test(ua) ? 'Tablet' : 'Desktop';
    const browser = /Chrome/.test(ua) && !/Edge/.test(ua) ? 'Chrome'
      : /Firefox/.test(ua) ? 'Firefox'
      : /Safari/.test(ua) && !/Chrome/.test(ua) ? 'Safari'
      : /Edge/.test(ua) ? 'Edge'
      : 'Other';
    return { device, browser };
  }

  return (
    <div className="space-y-4">
      {/* Summary */}
      <div className="grid gap-4 sm:grid-cols-3">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Successful Today</p>
                <p className="text-xl font-bold text-emerald-600">{successfulLogins.length}</p>
              </div>
              <CheckCircle2 className="size-8 text-emerald-500" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Failed Today</p>
                <p className="text-xl font-bold text-red-600">{failedLogins.length}</p>
              </div>
              <XCircle className="size-8 text-red-500" />
            </div>
          </CardContent>
        </Card>
        <Card className={suspiciousIps.length > 0 ? 'border-amber-200 dark:border-amber-900/50' : ''}>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Suspicious IPs</p>
                <p className="text-xl font-bold text-amber-600">{suspiciousIps.length}</p>
              </div>
              <AlertTriangle className="size-8 text-amber-500" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Login Trends Chart */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <Clock className="size-4 text-emerald-600" />
            Login Trends (Last 24 Hours)
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="h-48">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={trendData}>
                <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                <XAxis dataKey="hour" tick={{ fontSize: 10 }} className="text-muted-foreground" interval={3} />
                <YAxis tick={{ fontSize: 10 }} className="text-muted-foreground" />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'hsl(var(--card))',
                    border: '1px solid hsl(var(--border))',
                    borderRadius: '8px',
                    fontSize: '12px',
                  }}
                />
                <Bar dataKey="success" fill="hsl(152, 60%, 40%)" radius={[2, 2, 0, 0]} name="Successful" />
                <Bar dataKey="failed" fill="hsl(0, 72%, 51%)" radius={[2, 2, 0, 0]} name="Failed" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>

      {/* Suspicious Activity Alerts */}
      {suspiciousIps.length > 0 && (
        <Card className="border-amber-200 dark:border-amber-900/50">
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2 text-amber-600">
              <AlertTriangle className="size-4" />
              Suspicious Activity Alerts
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {suspiciousIps.map(({ ip, count }) => (
                <div key={ip} className="flex items-center justify-between py-1.5 px-3 rounded-lg bg-amber-50 dark:bg-amber-950/10">
                  <div className="flex items-center gap-2">
                    <Globe className="size-4 text-amber-600" />
                    <span className="text-sm font-mono">{ip}</span>
                  </div>
                  <Badge variant="secondary" className="text-xs bg-amber-100 text-amber-800 dark:bg-amber-950/30 dark:text-amber-400">
                    {count} failed attempts
                  </Badge>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Recent Logins */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="text-base">Recent Logins</CardTitle>
            <Select value={statusFilter} onValueChange={(v) => { setStatusFilter(v); setPage(1); }}>
              <SelectTrigger className="w-[140px]"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Logins</SelectItem>
                <SelectItem value="success">Successful</SelectItem>
                <SelectItem value="failed">Failed</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <div className="px-4 py-2">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
              <Input placeholder="Search by user or IP..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-9" />
            </div>
          </div>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>User</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>IP Address</TableHead>
                <TableHead>Device</TableHead>
                <TableHead>Browser</TableHead>
                <TableHead>Time</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                Array.from({ length: 5 }).map((_, i) => (
                  <TableRow key={i}>
                    {Array.from({ length: 6 }).map((_, j) => (
                      <TableCell key={j}><Skeleton className="h-5 w-full" /></TableCell>
                    ))}
                  </TableRow>
                ))
              ) : filteredLogs.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">No login activity recorded</TableCell>
                </TableRow>
              ) : (
                filteredLogs.map((log) => {
                  const { device, browser } = parseUserAgent(log.userAgent);
                  const isSuccess = log.action === 'login';
                  return (
                    <TableRow key={log.id}>
                      <TableCell className="text-sm">
                        <div className="flex items-center gap-2">
                          <User className="size-3.5 text-muted-foreground" />
                          {log.user?.name || 'Unknown'}
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge
                          variant="secondary"
                          className={`text-xs capitalize ${
                            isSuccess
                              ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/30 dark:text-emerald-400'
                              : 'bg-red-100 text-red-800 dark:bg-red-950/30 dark:text-red-400'
                          }`}
                        >
                          {isSuccess ? 'Success' : 'Failed'}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-sm font-mono">
                        <div className="flex items-center gap-1">
                          <Globe className="size-3.5 text-muted-foreground" />
                          {log.ip || '—'}
                        </div>
                      </TableCell>
                      <TableCell className="text-sm">{device}</TableCell>
                      <TableCell className="text-sm">{browser}</TableCell>
                      <TableCell className="text-sm text-muted-foreground whitespace-nowrap">{formatDateTime(log.createdAt)}</TableCell>
                    </TableRow>
                  );
                })
              )}
            </TableBody>
          </Table>
          {totalPages > 1 && (
            <div className="flex items-center justify-between px-4 py-3 border-t">
              <p className="text-sm text-muted-foreground">{(page - 1) * limit + 1}-{Math.min(page * limit, total)} of {total}</p>
              <div className="flex items-center gap-2">
                <Button variant="outline" size="icon" className="size-8" disabled={page <= 1} onClick={() => setPage(page - 1)}>
                  ←
                </Button>
                <Button variant="outline" size="icon" className="size-8" disabled={page >= totalPages} onClick={() => setPage(page + 1)}>
                  →
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
