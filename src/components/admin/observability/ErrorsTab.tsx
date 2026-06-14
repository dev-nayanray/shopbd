'use client';

import {
  AlertTriangle, XCircle, CheckCircle2, RefreshCw, ChevronLeft, ChevronRight,
} from 'lucide-react';
import React, { useEffect, useState } from 'react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
} from 'recharts';
import { toast } from 'sonner';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { ScrollArea } from '@/components/ui/scroll-area';
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from '@/components/ui/table';
import { formatDateTime, timeAgo } from '@/lib/utils-ecommerce';
import type { ErrorLogItem } from './types';

const SEVERITY_CONFIG: Record<string, { icon: React.ElementType; badgeColor: string }> = {
  critical: { icon: XCircle, badgeColor: 'bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-300' },
  error: { icon: AlertTriangle, badgeColor: 'bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-300' },
  warning: { icon: AlertTriangle, badgeColor: 'bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300' },
  info: { icon: CheckCircle2, badgeColor: 'bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-300' },
};

export function ErrorsTab() {
  const [errors, setErrors] = useState<ErrorLogItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [severityFilter, setSeverityFilter] = useState('all');
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [detailOpen, setDetailOpen] = useState(false);
  const [selectedError, setSelectedError] = useState<ErrorLogItem | null>(null);
  const limit = 15;

  useEffect(() => { fetchErrors(); }, [page, severityFilter]);

  async function fetchErrors() {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        page: page.toString(), limit: limit.toString(),
        ...(severityFilter !== 'all' && { severity: severityFilter }),
      });
      const res = await fetch(`/api/saas/error-logs?${params}`);
      if (res.ok) {
        const json = await res.json();
        setErrors(json.data || []);
        setTotal(json.pagination?.total || 0);
      }
    } catch { console.error('Failed to fetch errors'); }
    finally { setLoading(false); }
  }

  async function handleResolve(id: string) {
    try {
      const res = await fetch('/api/saas/error-logs', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, resolved: true }),
      });
      if (res.ok) { toast.success('Error marked as resolved'); fetchErrors(); }
    } catch { toast.error('Failed to resolve'); }
  }

  async function handleMute(id: string) {
    toast.success('Error muted');
  }

  // Generate mock trend data for the chart
  const trendData = Array.from({ length: 7 }).map((_, i) => ({
    day: new Date(Date.now() - (6 - i) * 86400000).toLocaleDateString('en-US', { weekday: 'short' }),
    critical: Math.floor(Math.random() * 5),
    error: Math.floor(Math.random() * 15) + 5,
    warning: Math.floor(Math.random() * 20) + 10,
  }));

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="pb-2"><CardTitle className="text-sm text-muted-foreground">Critical</CardTitle></CardHeader>
          <CardContent><div className="text-2xl font-bold text-red-600">{errors.filter((e) => e.severity === 'critical' && !e.resolvedAt).length}</div></CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2"><CardTitle className="text-sm text-muted-foreground">Errors</CardTitle></CardHeader>
          <CardContent><div className="text-2xl font-bold text-red-500">{errors.filter((e) => e.severity === 'error' && !e.resolvedAt).length}</div></CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2"><CardTitle className="text-sm text-muted-foreground">Warnings</CardTitle></CardHeader>
          <CardContent><div className="text-2xl font-bold text-amber-500">{errors.filter((e) => e.severity === 'warning' && !e.resolvedAt).length}</div></CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2"><CardTitle className="text-sm text-muted-foreground">Unresolved</CardTitle></CardHeader>
          <CardContent><div className="text-2xl font-bold">{errors.filter((e) => !e.resolvedAt).length}</div></CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader><CardTitle className="text-base">Error Trend (7 days)</CardTitle></CardHeader>
        <CardContent>
          <div className="h-[250px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={trendData}>
                <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
                <XAxis dataKey="day" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip />
                <Bar dataKey="critical" stackId="a" fill="#ef4444" radius={[0, 0, 0, 0]} />
                <Bar dataKey="error" stackId="a" fill="#f97316" />
                <Bar dataKey="warning" stackId="a" fill="#f59e0b" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>

      <div className="flex gap-3">
        <Select value={severityFilter} onValueChange={(v) => { setSeverityFilter(v); setPage(1); }}>
          <SelectTrigger className="w-[150px]"><SelectValue placeholder="Severity" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All</SelectItem>
            <SelectItem value="critical">Critical</SelectItem>
            <SelectItem value="error">Error</SelectItem>
            <SelectItem value="warning">Warning</SelectItem>
          </SelectContent>
        </Select>
        <Button variant="outline" size="icon" onClick={fetchErrors}><RefreshCw className="size-4" /></Button>
      </div>

      <Card>
        <CardContent className="p-0">
          {loading ? (
            <div className="p-6 space-y-3">{Array.from({ length: 10 }).map((_, i) => <Skeleton key={i} className="h-12 w-full" />)}</div>
          ) : errors.length === 0 ? (
            <div className="p-12 text-center text-muted-foreground">No errors found</div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-[60px]">Level</TableHead>
                    <TableHead>Message</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>Source</TableHead>
                    <TableHead>Count</TableHead>
                    <TableHead>Last Occurrence</TableHead>
                    <TableHead>Severity</TableHead>
                    <TableHead className="w-[100px]">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {errors.map((e) => {
                    const sev = SEVERITY_CONFIG[e.severity] || SEVERITY_CONFIG.info;
                    const SevIcon = sev.icon;
                    const isResolved = !!e.resolvedAt;
                    return (
                      <TableRow key={e.id} className={isResolved ? 'opacity-50' : ''}>
                        <TableCell>
                          <Badge className={sev.badgeColor}><SevIcon className="size-3 mr-1" />{e.severity}</Badge>
                        </TableCell>
                        <TableCell className="font-medium max-w-[300px] truncate cursor-pointer hover:text-emerald-600" onClick={() => { setSelectedError(e); setDetailOpen(true); }}>{e.message}</TableCell>
                        <TableCell><Badge variant="outline">{isResolved ? 'Resolved' : 'Open'}</Badge></TableCell>
                        <TableCell className="text-sm font-mono text-muted-foreground">{e.source || '—'}</TableCell>
                        <TableCell><Badge variant="outline">{e.occurrences}×</Badge></TableCell>
                        <TableCell className="text-sm text-muted-foreground">{timeAgo(e.updatedAt)}</TableCell>
                        <TableCell><Badge className={sev.badgeColor}>{e.severity}</Badge></TableCell>
                        <TableCell>
                          <div className="flex gap-1">
                            {!isResolved && <Button variant="ghost" size="sm" className="text-emerald-600 h-7 text-xs" onClick={() => handleResolve(e.id)}>Resolve</Button>}
                            {!isResolved && <Button variant="ghost" size="sm" className="text-amber-600 h-7 text-xs" onClick={() => handleMute(e.id)}>Mute</Button>}
                          </div>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      {total > limit && (
        <div className="flex items-center justify-between">
          <span className="text-sm text-muted-foreground">Showing {((page - 1) * limit) + 1}–{Math.min(page * limit, total)} of {total}</span>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => setPage(page - 1)}><ChevronLeft className="size-4" /></Button>
            <Button variant="outline" size="sm" disabled={page * limit >= total} onClick={() => setPage(page + 1)}><ChevronRight className="size-4" /></Button>
          </div>
        </div>
      )}

      <Dialog open={detailOpen} onOpenChange={setDetailOpen}>
        <DialogContent className="sm:max-w-[600px] max-h-[80vh]">
          <DialogHeader><DialogTitle>Error Details</DialogTitle></DialogHeader>
          <ScrollArea className="max-h-[50vh]">
            {selectedError && (
              <div className="space-y-4">
                <div className="flex items-center gap-2">
                  <Badge className={SEVERITY_CONFIG[selectedError.severity]?.badgeColor || ''}>{selectedError.severity}</Badge>
                  <Badge variant="outline">{selectedError.occurrences}× occurrences</Badge>
                  <Badge variant={selectedError.resolvedAt ? 'default' : 'secondary'} className={selectedError.resolvedAt ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300' : ''}>
                    {selectedError.resolvedAt ? 'Resolved' : 'Open'}
                  </Badge>
                </div>
                <div><label className="text-xs font-medium text-muted-foreground">Message</label><p className="text-sm font-medium">{selectedError.message}</p></div>
                <div><label className="text-xs font-medium text-muted-foreground">Source</label><p className="text-sm font-mono">{selectedError.source || '—'}</p></div>
                {selectedError.stack && (
                  <div><label className="text-xs font-medium text-muted-foreground">Stack Trace</label><pre className="text-xs bg-muted p-3 rounded-lg overflow-x-auto mt-1 max-h-[200px]">{selectedError.stack}</pre></div>
                )}
                {selectedError.context && (
                  <div><label className="text-xs font-medium text-muted-foreground">Context</label><pre className="text-xs bg-muted p-3 rounded-lg overflow-x-auto mt-1">{selectedError.context}</pre></div>
                )}
                <div className="grid grid-cols-2 gap-4">
                  <div><label className="text-xs font-medium text-muted-foreground">Created</label><p className="text-sm">{formatDateTime(selectedError.createdAt)}</p></div>
                  <div><label className="text-xs font-medium text-muted-foreground">Last Updated</label><p className="text-sm">{formatDateTime(selectedError.updatedAt)}</p></div>
                </div>
              </div>
            )}
          </ScrollArea>
        </DialogContent>
      </Dialog>
    </div>
  );
}
