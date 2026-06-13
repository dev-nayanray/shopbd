'use client';

import React, { useEffect, useState } from 'react';
import {
  Shield,
  FileText,
  AlertTriangle,
  Monitor,
  Search,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
  Eye,
  CheckCircle2,
  XCircle,
  AlertOctagon,
  Clock,
  User,
  Globe,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Separator } from '@/components/ui/separator';
import { Skeleton } from '@/components/ui/skeleton';
import { formatDateTime } from '@/lib/utils-ecommerce';
import { toast } from 'sonner';
import type { AuditLog, SecurityEvent } from '@/types';

type SecurityTab = 'audit' | 'events' | 'login-monitor';

export function AdminSecurity() {
  const [activeTab, setActiveTab] = useState<SecurityTab>('audit');
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([]);
  const [securityEvents, setSecurityEvents] = useState<SecurityEvent[]>([]);
  const [loginLogs, setLoginLogs] = useState<AuditLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [actionFilter, setActionFilter] = useState('all');
  const [severityFilter, setSeverityFilter] = useState('all');
  const [selectedLog, setSelectedLog] = useState<AuditLog | null>(null);
  const [selectedEvent, setSelectedEvent] = useState<SecurityEvent | null>(null);
  const [detailOpen, setDetailOpen] = useState(false);
  const limit = 15;

  useEffect(() => {
    if (activeTab === 'audit') fetchAuditLogs();
    else if (activeTab === 'events') fetchSecurityEvents();
    else if (activeTab === 'login-monitor') fetchLoginLogs();
  }, [activeTab, page, actionFilter, severityFilter]);

  async function fetchAuditLogs() {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        page: page.toString(),
        limit: limit.toString(),
        ...(actionFilter !== 'all' && { action: actionFilter }),
      });
      const res = await fetch(`/api/admin/audit-logs?${params}`);
      if (res.ok) {
        const json = await res.json();
        setAuditLogs(json.data || []);
        setTotal(json.pagination?.total || 0);
      }
    } catch (error) {
      console.error('Failed to fetch audit logs:', error);
    } finally {
      setLoading(false);
    }
  }

  async function fetchSecurityEvents() {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        page: page.toString(),
        limit: limit.toString(),
        ...(severityFilter !== 'all' && { severity: severityFilter }),
      });
      const res = await fetch(`/api/admin/security-events?${params}`);
      if (res.ok) {
        const json = await res.json();
        setSecurityEvents(json.data?.events || json.data || []);
        setTotal(json.data?.total || json.pagination?.total || 0);
      }
    } catch (error) {
      console.error('Failed to fetch security events:', error);
    } finally {
      setLoading(false);
    }
  }

  async function fetchLoginLogs() {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        page: page.toString(),
        limit: limit.toString(),
        action: 'login',
      });
      const res = await fetch(`/api/admin/audit-logs?${params}`);
      if (res.ok) {
        const json = await res.json();
        setLoginLogs(json.data || []);
        setTotal(json.pagination?.total || 0);
      }
    } catch (error) {
      console.error('Failed to fetch login logs:', error);
    } finally {
      setLoading(false);
    }
  }

  function getSeverityColor(severity: string) {
    switch (severity) {
      case 'critical': return 'bg-red-100 text-red-800 dark:bg-red-950/30 dark:text-red-400';
      case 'high': return 'bg-orange-100 text-orange-800 dark:bg-orange-950/30 dark:text-orange-400';
      case 'medium': return 'bg-amber-100 text-amber-800 dark:bg-amber-950/30 dark:text-amber-400';
      case 'low': return 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/30 dark:text-emerald-400';
      default: return 'bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-400';
    }
  }

  function getSeverityIcon(severity: string) {
    switch (severity) {
      case 'critical': return <AlertOctagon className="size-4 text-red-500" />;
      case 'high': return <AlertTriangle className="size-4 text-orange-500" />;
      case 'medium': return <AlertTriangle className="size-4 text-amber-500" />;
      default: return <CheckCircle2 className="size-4 text-emerald-500" />;
    }
  }

  const totalPages = Math.ceil(total / limit);
  const criticalEvents = securityEvents.filter((e) => e.severity === 'critical' && !e.resolved).length;
  const unresolvedEvents = securityEvents.filter((e) => !e.resolved).length;

  return (
    <div className="p-4 lg:p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2">
          <Shield className="size-6 text-emerald-600" />
          Security
        </h1>
        <p className="text-muted-foreground">Monitor security events, audit logs, and login activity</p>
      </div>

      <Tabs value={activeTab} onValueChange={(v) => { setActiveTab(v as SecurityTab); setPage(1); }}>
        <TabsList>
          <TabsTrigger value="audit" className="gap-1.5"><FileText className="size-3.5" /> Audit Logs</TabsTrigger>
          <TabsTrigger value="events" className="gap-1.5"><AlertTriangle className="size-3.5" /> Security Events</TabsTrigger>
          <TabsTrigger value="login-monitor" className="gap-1.5"><Monitor className="size-3.5" /> Login Monitor</TabsTrigger>
        </TabsList>

        {/* Audit Logs Tab */}
        <TabsContent value="audit" className="mt-4 space-y-4">
          <div className="grid gap-4 sm:grid-cols-3">
            <Card className="relative overflow-hidden">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">Total Logs</p>
                    <p className="text-2xl font-bold">{total}</p>
                  </div>
                  <div className="flex size-10 items-center justify-center rounded-lg bg-emerald-50 dark:bg-emerald-950/30">
                    <FileText className="size-5 text-emerald-600" />
                  </div>
                </div>
              </CardContent>
            </Card>
            <Card className="relative overflow-hidden">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">Actions Today</p>
                    <p className="text-2xl font-bold">{auditLogs.filter((l) => new Date(l.createdAt).toDateString() === new Date().toDateString()).length}</p>
                  </div>
                  <div className="flex size-10 items-center justify-center rounded-lg bg-amber-50 dark:bg-amber-950/30">
                    <Clock className="size-5 text-amber-600" />
                  </div>
                </div>
              </CardContent>
            </Card>
            <Card className="relative overflow-hidden">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">Unique Users</p>
                    <p className="text-2xl font-bold">{new Set(auditLogs.map((l) => l.userId).filter(Boolean)).size}</p>
                  </div>
                  <div className="flex size-10 items-center justify-center rounded-lg bg-teal-50 dark:bg-teal-950/30">
                    <User className="size-5 text-teal-600" />
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="flex gap-3">
            <Select value={actionFilter} onValueChange={(v) => { setActionFilter(v); setPage(1); }}>
              <SelectTrigger className="w-[160px]">
                <SelectValue placeholder="Action type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Actions</SelectItem>
                <SelectItem value="create">Create</SelectItem>
                <SelectItem value="update">Update</SelectItem>
                <SelectItem value="delete">Delete</SelectItem>
                <SelectItem value="login">Login</SelectItem>
              </SelectContent>
            </Select>
            <Button variant="outline" onClick={fetchAuditLogs}>
              <RefreshCw className="mr-2 size-4" /> Refresh
            </Button>
          </div>

          <Card>
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Action</TableHead>
                    <TableHead>Entity</TableHead>
                    <TableHead>User</TableHead>
                    <TableHead>IP</TableHead>
                    <TableHead>Date</TableHead>
                    <TableHead className="w-[50px]"></TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {loading ? (
                    Array.from({ length: 8 }).map((_, i) => (
                      <TableRow key={i}>
                        {Array.from({ length: 6 }).map((_, j) => (
                          <TableCell key={j}><Skeleton className="h-5 w-full" /></TableCell>
                        ))}
                      </TableRow>
                    ))
                  ) : auditLogs.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">No audit logs found</TableCell>
                    </TableRow>
                  ) : (
                    auditLogs.map((log) => (
                      <TableRow key={log.id}>
                        <TableCell>
                          <Badge variant="secondary" className="text-xs capitalize">{log.action}</Badge>
                        </TableCell>
                        <TableCell className="text-sm">
                          {log.entity ? (
                            <span>{log.entity} {log.entityId ? <span className="text-muted-foreground font-mono text-xs">#{log.entityId.slice(0, 8)}</span> : ''}</span>
                          ) : '—'}
                        </TableCell>
                        <TableCell className="text-sm">{log.user?.name || 'System'}</TableCell>
                        <TableCell className="text-sm font-mono text-muted-foreground">{log.ip || '—'}</TableCell>
                        <TableCell className="text-sm text-muted-foreground whitespace-nowrap">{formatDateTime(log.createdAt)}</TableCell>
                        <TableCell>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="size-8"
                            onClick={() => { setSelectedLog(log); setDetailOpen(true); }}
                          >
                            <Eye className="size-4" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </CardContent>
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
          </Card>
        </TabsContent>

        {/* Security Events Tab */}
        <TabsContent value="events" className="mt-4 space-y-4">
          <div className="grid gap-4 sm:grid-cols-3">
            <Card className="relative overflow-hidden">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">Critical</p>
                    <p className="text-2xl font-bold text-red-600">{criticalEvents}</p>
                  </div>
                  <div className="flex size-10 items-center justify-center rounded-lg bg-red-50 dark:bg-red-950/30">
                    <AlertOctagon className="size-5 text-red-600" />
                  </div>
                </div>
              </CardContent>
            </Card>
            <Card className="relative overflow-hidden">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">Unresolved</p>
                    <p className="text-2xl font-bold text-amber-600">{unresolvedEvents}</p>
                  </div>
                  <div className="flex size-10 items-center justify-center rounded-lg bg-amber-50 dark:bg-amber-950/30">
                    <AlertTriangle className="size-5 text-amber-600" />
                  </div>
                </div>
              </CardContent>
            </Card>
            <Card className="relative overflow-hidden">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">Total Events</p>
                    <p className="text-2xl font-bold">{securityEvents.length}</p>
                  </div>
                  <div className="flex size-10 items-center justify-center rounded-lg bg-emerald-50 dark:bg-emerald-950/30">
                    <Shield className="size-5 text-emerald-600" />
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="flex gap-3">
            <Select value={severityFilter} onValueChange={(v) => { setSeverityFilter(v); setPage(1); }}>
              <SelectTrigger className="w-[160px]">
                <SelectValue placeholder="Severity" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Severity</SelectItem>
                <SelectItem value="critical">Critical</SelectItem>
                <SelectItem value="high">High</SelectItem>
                <SelectItem value="medium">Medium</SelectItem>
                <SelectItem value="low">Low</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <Card>
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Type</TableHead>
                    <TableHead>Severity</TableHead>
                    <TableHead>IP</TableHead>
                    <TableHead>Details</TableHead>
                    <TableHead>Resolved</TableHead>
                    <TableHead>Date</TableHead>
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
                  ) : securityEvents.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                        <Shield className="mx-auto mb-2 size-8 text-emerald-500" />
                        <p>No security events - all clear!</p>
                      </TableCell>
                    </TableRow>
                  ) : (
                    securityEvents.map((event) => (
                      <TableRow key={event.id}>
                        <TableCell className="text-sm capitalize font-medium">{event.type?.replace(/_/g, ' ')}</TableCell>
                        <TableCell>
                          <div className="flex items-center gap-1.5">
                            {getSeverityIcon(event.severity)}
                            <Badge variant="secondary" className={`text-xs capitalize ${getSeverityColor(event.severity)}`}>
                              {event.severity}
                            </Badge>
                          </div>
                        </TableCell>
                        <TableCell className="text-sm font-mono">{event.ip || '—'}</TableCell>
                        <TableCell className="text-sm text-muted-foreground max-w-[200px] truncate">
                          {event.details ? (typeof event.details === 'string' ? event.details : JSON.stringify(event.details).slice(0, 80)) : '—'}
                        </TableCell>
                        <TableCell>
                          {event.resolved ? (
                            <CheckCircle2 className="size-4 text-emerald-500" />
                          ) : (
                            <XCircle className="size-4 text-red-500" />
                          )}
                        </TableCell>
                        <TableCell className="text-sm text-muted-foreground whitespace-nowrap">{formatDateTime(event.createdAt)}</TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Login Monitor Tab */}
        <TabsContent value="login-monitor" className="mt-4 space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Login Activity</CardTitle>
              <CardDescription>Monitor user login events and patterns</CardDescription>
            </CardHeader>
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>User</TableHead>
                    <TableHead>Action</TableHead>
                    <TableHead>IP Address</TableHead>
                    <TableHead>User Agent</TableHead>
                    <TableHead>Time</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {loading ? (
                    Array.from({ length: 5 }).map((_, i) => (
                      <TableRow key={i}>
                        {Array.from({ length: 5 }).map((_, j) => (
                          <TableCell key={j}><Skeleton className="h-5 w-full" /></TableCell>
                        ))}
                      </TableRow>
                    ))
                  ) : loginLogs.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={5} className="text-center py-8 text-muted-foreground">No login activity recorded</TableCell>
                    </TableRow>
                  ) : (
                    loginLogs.map((log) => (
                      <TableRow key={log.id}>
                        <TableCell className="text-sm">
                          <div className="flex items-center gap-2">
                            <User className="size-3.5 text-muted-foreground" />
                            {log.user?.name || 'Unknown'}
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge variant="secondary" className={`text-xs capitalize ${log.action === 'login' ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/30 dark:text-emerald-400' : 'bg-red-100 text-red-800 dark:bg-red-950/30 dark:text-red-400'}`}>
                            {log.action}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-sm font-mono">
                          <div className="flex items-center gap-1">
                            <Globe className="size-3.5 text-muted-foreground" />
                            {log.ip || '—'}
                          </div>
                        </TableCell>
                        <TableCell className="text-xs text-muted-foreground max-w-[200px] truncate">
                          {log.userAgent || '—'}
                        </TableCell>
                        <TableCell className="text-sm text-muted-foreground whitespace-nowrap">{formatDateTime(log.createdAt)}</TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </CardContent>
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
          </Card>
        </TabsContent>
      </Tabs>

      {/* Audit Log Detail Dialog */}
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
                <div className="capitalize font-medium">{selectedLog.action}</div>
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
