'use client';

import {
  AlertTriangle,
  AlertOctagon,
  CheckCircle2,
  XCircle,
  Eye,
  Shield,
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
import type { SecurityEvent } from './types';

export function SecurityEventsTab() {
  const [events, setEvents] = useState<SecurityEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [severityFilter, setSeverityFilter] = useState('all');
  const [typeFilter, setTypeFilter] = useState('all');
  const [selectedEvent, setSelectedEvent] = useState<SecurityEvent | null>(null);
  const [detailOpen, setDetailOpen] = useState(false);

  useEffect(() => {
    fetchEvents();
  }, [severityFilter, typeFilter]);

  async function fetchEvents() {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        limit: '50',
        ...(severityFilter !== 'all' && { severity: severityFilter }),
        ...(typeFilter !== 'all' && { type: typeFilter }),
      });
      const res = await fetch(`/api/admin/security-events?${params}`);
      if (res.ok) {
        const json = await res.json();
        setEvents(json.data?.events || json.data || []);
      }
    } catch (error) {
      console.error('Failed to fetch security events:', error);
    } finally {
      setLoading(false);
    }
  }

  async function acknowledgeEvent(eventId: string) {
    try {
      const res = await fetch(`/api/admin/security-events`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: eventId, resolved: true }),
      });
      if (res.ok) {
        toast.success('Event acknowledged');
        setEvents((prev) => prev.map((e) => e.id === eventId ? { ...e, resolved: true } : e));
        if (selectedEvent?.id === eventId) {
          setSelectedEvent({ ...selectedEvent, resolved: true });
        }
      } else {
        toast.error('Failed to acknowledge event');
      }
    } catch {
      toast.error('Failed to acknowledge event');
    }
  }

  function openDetail(event: SecurityEvent) {
    setSelectedEvent(event);
    setDetailOpen(true);
  }

  function getSeverityColor(severity: string): string {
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

  const eventTypes = [...new Set(events.map((e) => e.type))].filter(Boolean);

  return (
    <div className="space-y-4">
      {/* Filters */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <div className="flex gap-2 flex-wrap">
          <Select value={severityFilter} onValueChange={setSeverityFilter}>
            <SelectTrigger className="w-[150px]"><SelectValue placeholder="Severity" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Severity</SelectItem>
              <SelectItem value="critical">Critical</SelectItem>
              <SelectItem value="high">High</SelectItem>
              <SelectItem value="medium">Medium</SelectItem>
              <SelectItem value="low">Low</SelectItem>
            </SelectContent>
          </Select>
          {eventTypes.length > 0 && (
            <Select value={typeFilter} onValueChange={setTypeFilter}>
              <SelectTrigger className="w-[160px]"><SelectValue placeholder="Event Type" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Types</SelectItem>
                {eventTypes.map((type) => (
                  <SelectItem key={type} value={type} className="capitalize">{type.replace(/_/g, ' ')}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}
        </div>
        <div className="flex gap-2 text-sm">
          <span className="text-muted-foreground">Unresolved:</span>
          <span className="font-medium">{events.filter((e) => !e.resolved).length}</span>
          <span className="text-muted-foreground ml-2">Critical:</span>
          <span className="font-medium text-red-600">{events.filter((e) => e.severity === 'critical' && !e.resolved).length}</span>
        </div>
      </div>

      {/* Events Table */}
      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Type</TableHead>
                <TableHead>Severity</TableHead>
                <TableHead>Description</TableHead>
                <TableHead>IP</TableHead>
                <TableHead>User</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Timestamp</TableHead>
                <TableHead className="w-[100px]">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                Array.from({ length: 5 }).map((_, i) => (
                  <TableRow key={i}>
                    {Array.from({ length: 8 }).map((_, j) => (
                      <TableCell key={j}><Skeleton className="h-5 w-full" /></TableCell>
                    ))}
                  </TableRow>
                ))
              ) : events.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={8} className="text-center py-8 text-muted-foreground">
                    <Shield className="mx-auto mb-2 size-8 text-emerald-500" />
                    <p>No security events — all clear!</p>
                  </TableCell>
                </TableRow>
              ) : (
                events.map((event) => (
                  <TableRow key={event.id} className={event.severity === 'critical' && !event.resolved ? 'bg-red-50/50 dark:bg-red-950/10' : ''}>
                    <TableCell className="text-sm capitalize font-medium">{event.type?.replace(/_/g, ' ')}</TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1.5">
                        {getSeverityIcon(event.severity)}
                        <Badge variant="secondary" className={`text-xs capitalize ${getSeverityColor(event.severity)}`}>
                          {event.severity}
                        </Badge>
                      </div>
                    </TableCell>
                    <TableCell className="text-sm text-muted-foreground max-w-[200px] truncate">
                      {event.details
                        ? (typeof event.details === 'string' ? event.details.slice(0, 80) : JSON.stringify(event.details).slice(0, 80))
                        : '—'}
                    </TableCell>
                    <TableCell className="text-sm font-mono">{event.ip || '—'}</TableCell>
                    <TableCell className="text-sm">{event.user?.name || '—'}</TableCell>
                    <TableCell>
                      {event.resolved ? (
                        <CheckCircle2 className="size-4 text-emerald-500" />
                      ) : (
                        <XCircle className="size-4 text-red-500" />
                      )}
                    </TableCell>
                    <TableCell className="text-sm text-muted-foreground whitespace-nowrap">{formatDateTime(event.createdAt)}</TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1">
                        <Button variant="ghost" size="icon" className="size-7" onClick={() => openDetail(event)}>
                          <Eye className="size-3.5" />
                        </Button>
                        {!event.resolved && (
                          <Button variant="ghost" size="icon" className="size-7 text-emerald-600" onClick={() => acknowledgeEvent(event.id)}>
                            <CheckCircle2 className="size-3.5" />
                          </Button>
                        )}
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Event Detail Dialog */}
      <Dialog open={detailOpen} onOpenChange={setDetailOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              Security Event Detail
              {selectedEvent && getSeverityIcon(selectedEvent.severity)}
            </DialogTitle>
            <DialogDescription>Full information about this security event</DialogDescription>
          </DialogHeader>
          {selectedEvent && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-3 text-sm">
                <div><span className="text-muted-foreground">Type:</span></div>
                <div className="capitalize font-medium">{selectedEvent.type?.replace(/_/g, ' ')}</div>
                <div><span className="text-muted-foreground">Severity:</span></div>
                <div><Badge variant="secondary" className={`text-xs capitalize ${getSeverityColor(selectedEvent.severity)}`}>{selectedEvent.severity}</Badge></div>
                <div><span className="text-muted-foreground">IP:</span></div>
                <div className="font-mono">{selectedEvent.ip || '—'}</div>
                <div><span className="text-muted-foreground">User:</span></div>
                <div>{selectedEvent.user?.name || '—'}</div>
                <div><span className="text-muted-foreground">Resolved:</span></div>
                <div>{selectedEvent.resolved ? <CheckCircle2 className="size-4 text-emerald-500" /> : <XCircle className="size-4 text-red-500" />}</div>
                <div><span className="text-muted-foreground">Time:</span></div>
                <div>{formatDateTime(selectedEvent.createdAt)}</div>
              </div>
              {selectedEvent.details && (
                <>
                  <Separator />
                  <div>
                    <p className="text-sm font-medium mb-1">Raw Data</p>
                    <pre className="rounded-lg bg-muted/50 p-3 text-xs overflow-auto max-h-[200px]">
                      {typeof selectedEvent.details === 'string' ? selectedEvent.details : JSON.stringify(selectedEvent.details, null, 2)}
                    </pre>
                  </div>
                </>
              )}
              {!selectedEvent.resolved && (
                <Button className="w-full bg-emerald-600 hover:bg-emerald-700" onClick={() => acknowledgeEvent(selectedEvent.id)}>
                  <CheckCircle2 className="mr-2 size-4" /> Acknowledge Event
                </Button>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
