'use client';

import { FileText, CheckCircle2, XCircle, AlertTriangle, Clock, Filter, RefreshCw } from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { formatDateTime } from '@/lib/utils-ecommerce';
import type { ChannelSyncLog } from './types';

const typeLabels: Record<string, string> = { product: 'Product Sync', inventory: 'Inventory Sync', order: 'Order Sync', pricing: 'Pricing Sync' };
const logColors: Record<string, string> = {
  success: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/30 dark:text-emerald-300',
  partial: 'bg-amber-100 text-amber-700 dark:bg-amber-950/30 dark:text-amber-300',
  failed: 'bg-red-100 text-red-700 dark:bg-red-950/30 dark:text-red-300',
};
const logIcons: Record<string, React.ElementType> = { success: CheckCircle2, partial: AlertTriangle, failed: XCircle };

export function SyncLogsTab() {
  const [logs, setLogs] = useState<ChannelSyncLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterChannel, setFilterChannel] = useState('all');
  const [filterType, setFilterType] = useState('all');
  const [filterStatus, setFilterStatus] = useState('all');
  const [showDetail, setShowDetail] = useState(false);
  const [selectedLog, setSelectedLog] = useState<ChannelSyncLog | null>(null);

  useEffect(() => { fetchLogs(); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (!loading) fetchLogs(); }, [filterChannel, filterType, filterStatus]); // eslint-disable-line react-hooks/exhaustive-deps

  const fetchLogs = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (filterChannel !== 'all') params.set('integrationId', filterChannel);
      if (filterType !== 'all') params.set('syncType', filterType);
      if (filterStatus !== 'all') params.set('status', filterStatus);
      const res = await fetch(`/api/omnichannel/sync-logs?${params.toString()}`);
      const data = await res.json();
      setLogs(data.data || []);
    } catch { toast.error('Failed to fetch sync logs'); } finally { setLoading(false); }
  };

  const getDuration = (log: ChannelSyncLog) => {
    if (!log.completedAt) return '—';
    const ms = new Date(log.completedAt).getTime() - new Date(log.startedAt).getTime();
    if (ms < 1000) return `${ms}ms`;
    if (ms < 60000) return `${(ms / 1000).toFixed(1)}s`;
    return `${(ms / 60000).toFixed(1)}m`;
  };

  const parseErrors = (errors: string | null): string[] => {
    if (!errors) return [];
    try { const parsed = JSON.parse(errors); return Array.isArray(parsed) ? parsed : [errors]; } catch { return [errors]; }
  };

  const successCount = logs.filter(l => l.status === 'success').length;
  const partialCount = logs.filter(l => l.status === 'partial').length;
  const failedCount = logs.filter(l => l.status === 'failed').length;

  if (loading) return (
    <div className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-3">{Array.from({ length: 3 }).map((_, i) => <Card key={i}><CardContent className="p-4"><Skeleton className="h-16 w-full" /></CardContent></Card>)}</div>
      <Card><CardContent className="p-0"><Skeleton className="h-64 w-full" /></CardContent></Card>
    </div>
  );

  return (
    <div className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-3">
        <Card><CardContent className="p-4"><div className="text-sm text-muted-foreground">Success</div><div className="text-2xl font-bold text-emerald-600">{successCount}</div></CardContent></Card>
        <Card><CardContent className="p-4"><div className="text-sm text-muted-foreground">Partial</div><div className="text-2xl font-bold text-amber-600">{partialCount}</div></CardContent></Card>
        <Card><CardContent className="p-4"><div className="text-sm text-muted-foreground">Failed</div><div className="text-2xl font-bold text-red-600">{failedCount}</div></CardContent></Card>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <div className="flex items-center gap-1 text-sm text-muted-foreground"><Filter className="size-4" /> Filters:</div>
        <Select value={filterChannel} onValueChange={setFilterChannel}>
          <SelectTrigger className="w-40"><SelectValue placeholder="All Channels" /></SelectTrigger>
          <SelectContent><SelectItem value="all">All Channels</SelectItem><SelectItem value="amazon">Amazon</SelectItem><SelectItem value="ebay">eBay</SelectItem><SelectItem value="facebook">Facebook</SelectItem><SelectItem value="instagram">Instagram</SelectItem></SelectContent>
        </Select>
        <Select value={filterType} onValueChange={setFilterType}>
          <SelectTrigger className="w-36"><SelectValue placeholder="All Types" /></SelectTrigger>
          <SelectContent><SelectItem value="all">All Types</SelectItem><SelectItem value="product">Product</SelectItem><SelectItem value="inventory">Inventory</SelectItem><SelectItem value="order">Order</SelectItem><SelectItem value="pricing">Pricing</SelectItem></SelectContent>
        </Select>
        <Select value={filterStatus} onValueChange={setFilterStatus}>
          <SelectTrigger className="w-36"><SelectValue placeholder="All Status" /></SelectTrigger>
          <SelectContent><SelectItem value="all">All Status</SelectItem><SelectItem value="success">Success</SelectItem><SelectItem value="partial">Partial</SelectItem><SelectItem value="failed">Failed</SelectItem></SelectContent>
        </Select>
        <Button variant="outline" size="sm" onClick={() => fetchLogs()}><RefreshCw className="size-3 mr-1" /> Refresh</Button>
      </div>

      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Timestamp</TableHead><TableHead className="hidden sm:table-cell">Channel</TableHead><TableHead>Type</TableHead>
                <TableHead>Status</TableHead><TableHead className="hidden md:table-cell">Records</TableHead><TableHead className="hidden lg:table-cell">Duration</TableHead><TableHead className="text-right">Details</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {logs.length === 0 ? (
                <TableRow><TableCell colSpan={7} className="text-center py-8 text-muted-foreground">No sync logs found</TableCell></TableRow>
              ) : logs.map(log => {
                const StatusIcon = logIcons[log.status] || Clock;
                return (
                  <TableRow key={log.id}>
                    <TableCell className="text-sm">{formatDateTime(log.startedAt)}</TableCell>
                    <TableCell className="hidden sm:table-cell"><Badge variant="outline" className="text-[10px]">{log.integration?.platform || '—'}</Badge></TableCell>
                    <TableCell><Badge variant="secondary" className="text-[10px]">{typeLabels[log.syncType] || log.syncType}</Badge></TableCell>
                    <TableCell><Badge className={`text-[10px] ${logColors[log.status] || ''}`}><StatusIcon className="size-3 mr-1" />{log.status}</Badge></TableCell>
                    <TableCell className="hidden md:table-cell text-sm">{log.recordsSynced}/{log.recordsTotal}</TableCell>
                    <TableCell className="hidden lg:table-cell text-sm text-muted-foreground">{getDuration(log)}</TableCell>
                    <TableCell className="text-right"><Button variant="ghost" size="sm" onClick={() => { setSelectedLog(log); setShowDetail(true); }}><FileText className="size-4" /></Button></TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Detail Dialog */}
      <Dialog open={showDetail} onOpenChange={setShowDetail}>
        <DialogContent className="max-w-lg">
          <DialogHeader><DialogTitle>Sync Log Detail</DialogTitle><DialogDescription>{selectedLog?.integration?.name || 'Sync log'}</DialogDescription></DialogHeader>
          {selectedLog && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-3 text-sm">
                <div><span className="text-muted-foreground">Type:</span></div><div>{typeLabels[selectedLog.syncType] || selectedLog.syncType}</div>
                <div><span className="text-muted-foreground">Status:</span></div><div><Badge className={`text-[10px] ${logColors[selectedLog.status] || ''}`}>{selectedLog.status}</Badge></div>
                <div><span className="text-muted-foreground">Records:</span></div><div>{selectedLog.recordsSynced}/{selectedLog.recordsTotal}</div>
                <div><span className="text-muted-foreground">Started:</span></div><div>{formatDateTime(selectedLog.startedAt)}</div>
                <div><span className="text-muted-foreground">Completed:</span></div><div>{selectedLog.completedAt ? formatDateTime(selectedLog.completedAt) : '—'}</div>
                <div><span className="text-muted-foreground">Duration:</span></div><div>{getDuration(selectedLog)}</div>
                <div><span className="text-muted-foreground">Channel:</span></div><div>{selectedLog.integration?.platform || '—'}</div>
              </div>
              {parseErrors(selectedLog.errors).length > 0 && (
                <div className="p-3 rounded-lg bg-red-50 dark:bg-red-950/20">
                  <p className="text-xs font-medium text-red-700 dark:text-red-400 mb-1">Errors</p>
                  {parseErrors(selectedLog.errors).map((err, i) => <p key={i} className="text-xs text-red-600 dark:text-red-300">{typeof err === 'string' ? err : JSON.stringify(err)}</p>)}
                </div>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
