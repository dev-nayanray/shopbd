'use client';

import {
  FileText,
  Search,
  RefreshCw,
  Eye,
  ChevronLeft,
  ChevronRight,
  Download,
} from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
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
import { formatDateTime } from '@/lib/utils-ecommerce';
import type { AuditLog } from './types';

export function AuditLogsTab() {
  const [logs, setLogs] = useState<AuditLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [actionFilter, setActionFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [selectedLog, setSelectedLog] = useState<AuditLog | null>(null);
  const [detailOpen, setDetailOpen] = useState(false);
  const limit = 15;

  useEffect(() => {
    fetchLogs();
  }, [page, actionFilter]);

  async function fetchLogs() {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        page: page.toString(),
        limit: limit.toString(),
        ...(actionFilter !== 'all' && { action: actionFilter }),
        ...(search && { search }),
        ...(dateFrom && { startDate: dateFrom }),
        ...(dateTo && { endDate: dateTo }),
      });
      const res = await fetch(`/api/admin/audit-logs?${params}`);
      if (res.ok) {
        const json = await res.json();
        setLogs(json.data || []);
        setTotal(json.pagination?.total || 0);
      }
    } catch (error) {
      console.error('Failed to fetch audit logs:', error);
    } finally {
      setLoading(false);
    }
  }

  function openDetail(log: AuditLog) {
    setSelectedLog(log);
    setDetailOpen(true);
  }

  async function exportLogs() {
    try {
      const params = new URLSearchParams({
        limit: '1000',
        ...(actionFilter !== 'all' && { action: actionFilter }),
        ...(dateFrom && { startDate: dateFrom }),
        ...(dateTo && { endDate: dateTo }),
      });
      const res = await fetch(`/api/admin/audit-logs?${params}`);
      if (res.ok) {
        const json = await res.json();
        const csvData = (json.data || []).map((log: AuditLog) => ({
          Timestamp: log.createdAt,
          Action: log.action,
          Entity: log.entity || '',
          EntityID: log.entityId || '',
          User: log.user?.name || 'System',
          IP: log.ip || '',
        }));
        const csv = [
          Object.keys(csvData[0] || {}).join(','),
          ...csvData.map((row: Record<string, string>) => Object.values(row).join(',')),
        ].join('\n');
        const blob = new Blob([csv], { type: 'text/csv' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `audit-logs-${new Date().toISOString().slice(0, 10)}.csv`;
        a.click();
        URL.revokeObjectURL(url);
        toast.success('Logs exported');
      }
    } catch {
      toast.error('Failed to export logs');
    }
  }

  const totalPages = Math.ceil(total / limit);

  const actionBadgeColors: Record<string, string> = {
    create: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/30 dark:text-emerald-400',
    update: 'bg-amber-100 text-amber-800 dark:bg-amber-950/30 dark:text-amber-400',
    delete: 'bg-red-100 text-red-800 dark:bg-red-950/30 dark:text-red-400',
    login: 'bg-blue-100 text-blue-800 dark:bg-blue-950/30 dark:text-blue-400',
  };

  return (
    <div className="space-y-4">
      {/* Filters */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <div className="flex gap-2 flex-wrap">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
            <Input placeholder="Search logs..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-9" />
          </div>
          <Select value={actionFilter} onValueChange={(v) => { setActionFilter(v); setPage(1); }}>
            <SelectTrigger className="w-[140px]"><SelectValue placeholder="Action" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Actions</SelectItem>
              <SelectItem value="create">Create</SelectItem>
              <SelectItem value="update">Update</SelectItem>
              <SelectItem value="delete">Delete</SelectItem>
              <SelectItem value="login">Login</SelectItem>
            </SelectContent>
          </Select>
          <Input type="date" value={dateFrom} onChange={(e) => setDateFrom(e.target.value)} className="w-[140px]" placeholder="From" />
          <Input type="date" value={dateTo} onChange={(e) => setDateTo(e.target.value)} className="w-[140px]" placeholder="To" />
          <Button variant="outline" size="icon" onClick={fetchLogs}>
            <RefreshCw className="size-4" />
          </Button>
        </div>
        <Button variant="outline" onClick={exportLogs}>
          <Download className="mr-2 size-4" /> Export
        </Button>
      </div>

      {/* Log Table */}
      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Timestamp</TableHead>
                <TableHead>User</TableHead>
                <TableHead>Action</TableHead>
                <TableHead>Resource</TableHead>
                <TableHead>IP</TableHead>
                <TableHead>Details</TableHead>
                <TableHead className="w-[50px]"></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                Array.from({ length: 8 }).map((_, i) => (
                  <TableRow key={i}>
                    {Array.from({ length: 7 }).map((_, j) => (
                      <TableCell key={j}><Skeleton className="h-5 w-full" /></TableCell>
                    ))}
                  </TableRow>
                ))
              ) : logs.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">
                    <FileText className="mx-auto mb-2 size-8 opacity-20" />
                    No audit logs found
                  </TableCell>
                </TableRow>
              ) : (
                logs.map((log) => (
                  <TableRow key={log.id}>
                    <TableCell className="text-sm text-muted-foreground whitespace-nowrap">{formatDateTime(log.createdAt)}</TableCell>
                    <TableCell className="text-sm">{log.user?.name || 'System'}</TableCell>
                    <TableCell>
                      <Badge variant="secondary" className={`text-xs capitalize ${actionBadgeColors[log.action] || ''}`}>{log.action}</Badge>
                    </TableCell>
                    <TableCell className="text-sm">
                      {log.entity ? (
                        <span>{log.entity} {log.entityId ? <span className="text-muted-foreground font-mono text-xs">#{log.entityId.slice(0, 8)}</span> : ''}</span>
                      ) : '—'}
                    </TableCell>
                    <TableCell className="text-sm font-mono text-muted-foreground">{log.ip || '—'}</TableCell>
                    <TableCell className="text-sm text-muted-foreground max-w-[150px] truncate">
                      {log.newValues
                        ? (typeof log.newValues === 'string' ? log.newValues.slice(0, 50) : JSON.stringify(log.newValues).slice(0, 50))
                        : '—'}
                    </TableCell>
                    <TableCell>
                      <Button variant="ghost" size="icon" className="size-8" onClick={() => openDetail(log)}>
                        <Eye className="size-4" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
          {totalPages > 1 && (
            <div className="flex items-center justify-between px-4 py-3 border-t">
              <p className="text-sm text-muted-foreground">{(page - 1) * limit + 1}-{Math.min(page * limit, total)} of {total}</p>
              <div className="flex items-center gap-2">
                <Button variant="outline" size="icon" className="size-8" disabled={page <= 1} onClick={() => setPage(page - 1)}>
                  <ChevronLeft className="size-4" />
                </Button>
                <Button variant="outline" size="icon" className="size-8" disabled={page >= totalPages} onClick={() => setPage(page + 1)}>
                  <ChevronRight className="size-4" />
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Log Detail Dialog */}
      <Dialog open={detailOpen} onOpenChange={setDetailOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Audit Log Details</DialogTitle>
            <DialogDescription>Detailed information about this audit event</DialogDescription>
          </DialogHeader>
          {selectedLog && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-3 text-sm">
                <div><span className="text-muted-foreground">Action:</span></div>
                <div><Badge variant="secondary" className={`text-xs capitalize ${actionBadgeColors[selectedLog.action] || ''}`}>{selectedLog.action}</Badge></div>
                <div><span className="text-muted-foreground">Entity:</span></div>
                <div>{selectedLog.entity || '—'}</div>
                <div><span className="text-muted-foreground">Entity ID:</span></div>
                <div className="font-mono text-xs">{selectedLog.entityId || '—'}</div>
                <div><span className="text-muted-foreground">User:</span></div>
                <div>{selectedLog.user?.name || selectedLog.userId || 'System'}</div>
                <div><span className="text-muted-foreground">IP Address:</span></div>
                <div className="font-mono">{selectedLog.ip || '—'}</div>
                <div><span className="text-muted-foreground">User Agent:</span></div>
                <div className="text-xs break-all">{selectedLog.userAgent || '—'}</div>
                <div><span className="text-muted-foreground">Time:</span></div>
                <div>{formatDateTime(selectedLog.createdAt)}</div>
              </div>
              {selectedLog.oldValues && (
                <>
                  <Separator />
                  <div>
                    <p className="text-sm font-medium mb-1">Old Values</p>
                    <pre className="rounded-lg bg-muted/50 p-3 text-xs overflow-auto max-h-[150px]">
                      {typeof selectedLog.oldValues === 'string' ? selectedLog.oldValues : JSON.stringify(selectedLog.oldValues, null, 2)}
                    </pre>
                  </div>
                </>
              )}
              {selectedLog.newValues && (
                <div>
                  <p className="text-sm font-medium mb-1">New Values</p>
                  <pre className="rounded-lg bg-muted/50 p-3 text-xs overflow-auto max-h-[150px]">
                    {typeof selectedLog.newValues === 'string' ? selectedLog.newValues : JSON.stringify(selectedLog.newValues, null, 2)}
                  </pre>
                </div>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
