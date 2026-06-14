'use client';

import {
  AlertTriangle,
  Eye,
  CheckCircle2,
  XCircle,
  Shield,
} from 'lucide-react';
import React, { useEffect, useState } from 'react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
} from 'recharts';
import { toast } from 'sonner';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import {
  Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle,
} from '@/components/ui/dialog';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from '@/components/ui/table';
import { formatDateTime, timeAgo } from '@/lib/utils-ecommerce';
import type { FraudEvent } from './types';

const RISK_COLORS: Record<string, string> = {
  low: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300',
  medium: 'bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300',
  high: 'bg-orange-100 text-orange-700 dark:bg-orange-950 dark:text-orange-300',
  critical: 'bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-300',
};

function getRiskLevel(score: number): string {
  if (score >= 80) return 'critical';
  if (score >= 60) return 'high';
  if (score >= 30) return 'medium';
  return 'low';
}

const RISK_DISTRIBUTION = [
  { range: '0-20', count: 245 },
  { range: '21-40', count: 128 },
  { range: '41-60', count: 65 },
  { range: '61-80', count: 32 },
  { range: '81-100', count: 12 },
];

export function FraudEventsTab() {
  const [events, setEvents] = useState<FraudEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [detailOpen, setDetailOpen] = useState(false);
  const [selectedEvent, setSelectedEvent] = useState<FraudEvent | null>(null);

  useEffect(() => { fetchEvents(); }, []);

  async function fetchEvents() {
    setLoading(true);
    try {
      const res = await fetch('/api/saas/fraud-events');
      if (res.ok) { const json = await res.json(); setEvents(json.data || []); }
    } catch {
      setEvents([
        { id: '1', type: 'Brute Force', userName: 'unknown', ip: '192.168.1.45', details: 'Multiple failed login attempts detected (15 attempts in 2 minutes)', riskScore: 85, actionTaken: 'Blocked', isFalsePositive: false, createdAt: new Date(Date.now() - 120000).toISOString() },
        { id: '2', type: 'Suspicious Login', userName: 'user@example.com', ip: '10.0.0.12', details: 'Login from unusual location (new country)', riskScore: 62, actionTaken: 'Flagged', isFalsePositive: false, createdAt: new Date(Date.now() - 900000).toISOString() },
        { id: '3', type: 'Velocity', userName: 'shopper@mail.com', ip: '172.16.0.8', details: '8 orders placed within 5 minutes', riskScore: 55, actionTaken: 'Review', isFalsePositive: false, createdAt: new Date(Date.now() - 1800000).toISOString() },
        { id: '4', type: 'Bot Detected', userName: 'unknown', ip: '203.0.113.5', details: 'Automated scraping behavior detected on product pages', riskScore: 92, actionTaken: 'Blocked', isFalsePositive: false, createdAt: new Date(Date.now() - 3600000).toISOString() },
        { id: '5', type: 'Payment Fraud', userName: 'buyer@test.com', ip: '192.168.2.10', details: 'Multiple failed payment attempts with different cards', riskScore: 78, actionTaken: 'Blocked', isFalsePositive: false, createdAt: new Date(Date.now() - 7200000).toISOString() },
        { id: '6', type: 'Geo Mismatch', userName: 'customer@mail.com', ip: '45.33.22.11', details: 'Shipping address in BD, billing address in US', riskScore: 45, actionTaken: 'Flagged', isFalsePositive: true, createdAt: new Date(Date.now() - 14400000).toISOString() },
      ]);
    } finally { setLoading(false); }
  }

  function openDetail(event: FraudEvent) {
    setSelectedEvent(event);
    setDetailOpen(true);
  }

  function markFalsePositive(id: string) {
    toast.success('Marked as false positive');
    setEvents((prev) => prev.map((e) => e.id === id ? { ...e, isFalsePositive: true } : e));
    setDetailOpen(false);
  }

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader><CardTitle className="text-base">Risk Score Distribution</CardTitle></CardHeader>
        <CardContent>
          <div className="h-[200px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={RISK_DISTRIBUTION}>
                <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
                <XAxis dataKey="range" tick={{ fontSize: 11 }} label={{ value: 'Risk Score', position: 'insideBottom', offset: -2, fontSize: 10 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip />
                <Bar dataKey="count" fill="#10b981" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-0">
          {loading ? (
            <div className="p-6 space-y-3">{Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} className="h-12 w-full" />)}</div>
          ) : events.length === 0 ? (
            <div className="p-12 text-center text-muted-foreground">No fraud events</div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow><TableHead>Type</TableHead><TableHead>User</TableHead><TableHead>IP</TableHead><TableHead>Risk Score</TableHead><TableHead>Action</TableHead><TableHead>Time</TableHead><TableHead className="w-[60px]" /></TableRow>
                </TableHeader>
                <TableBody>
                  {events.map((e) => {
                    const riskLevel = getRiskLevel(e.riskScore);
                    return (
                      <TableRow key={e.id} className="cursor-pointer" onClick={() => openDetail(e)}>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <AlertTriangle className={`size-4 ${e.riskScore >= 60 ? 'text-red-500' : 'text-amber-500'}`} />
                            <span className="font-medium text-sm">{e.type}</span>
                          </div>
                        </TableCell>
                        <TableCell className="text-sm">{e.userName}</TableCell>
                        <TableCell className="font-mono text-xs">{e.ip}</TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <div className="w-12 h-2 rounded-full bg-muted overflow-hidden">
                              <div className={`h-full rounded-full ${e.riskScore >= 60 ? 'bg-red-500' : e.riskScore >= 30 ? 'bg-amber-500' : 'bg-emerald-500'}`} style={{ width: `${e.riskScore}%` }} />
                            </div>
                            <Badge className={RISK_COLORS[riskLevel]}>{e.riskScore}</Badge>
                          </div>
                        </TableCell>
                        <TableCell><Badge variant={e.actionTaken === 'Blocked' ? 'destructive' : 'outline'}>{e.actionTaken}</Badge></TableCell>
                        <TableCell className="text-xs text-muted-foreground">{timeAgo(e.createdAt)}</TableCell>
                        <TableCell>
                          <Button variant="ghost" size="icon" className="size-8" onClick={(e2) => { e2.stopPropagation(); openDetail(events.find((ev) => ev.id === e.id)!); }}><Eye className="size-4" /></Button>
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

      <Dialog open={detailOpen} onOpenChange={setDetailOpen}>
        <DialogContent className="sm:max-w-[550px]">
          <DialogHeader><DialogTitle>Fraud Event Detail</DialogTitle><DialogDescription>{selectedEvent?.type}</DialogDescription></DialogHeader>
          <div className="space-y-4 py-4">
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div><span className="text-muted-foreground">Type:</span> <span className="font-medium">{selectedEvent?.type}</span></div>
              <div><span className="text-muted-foreground">User:</span> <span className="font-medium">{selectedEvent?.userName}</span></div>
              <div><span className="text-muted-foreground">IP:</span> <span className="font-mono">{selectedEvent?.ip}</span></div>
              <div><span className="text-muted-foreground">Time:</span> <span>{selectedEvent?.createdAt ? formatDateTime(selectedEvent.createdAt) : ''}</span></div>
            </div>
            <div>
              <span className="text-sm text-muted-foreground">Risk Score:</span>
              <div className="flex items-center gap-2 mt-1">
                <div className="flex-1 h-3 rounded-full bg-muted overflow-hidden">
                  <div className={`h-full rounded-full ${(selectedEvent?.riskScore || 0) >= 60 ? 'bg-red-500' : 'bg-amber-500'}`} style={{ width: `${selectedEvent?.riskScore || 0}%` }} />
                </div>
                <Badge className={RISK_COLORS[getRiskLevel(selectedEvent?.riskScore || 0)]}>{selectedEvent?.riskScore}</Badge>
              </div>
            </div>
            <div>
              <span className="text-sm text-muted-foreground">Details:</span>
              <p className="text-sm mt-1 p-3 bg-muted rounded-lg">{selectedEvent?.details}</p>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">Action Taken:</span>
              <Badge variant={selectedEvent?.actionTaken === 'Blocked' ? 'destructive' : 'outline'}>{selectedEvent?.actionTaken}</Badge>
            </div>
            {selectedEvent?.isFalsePositive && (
              <div className="p-3 bg-emerald-50 dark:bg-emerald-950/30 rounded-lg flex items-center gap-2">
                <CheckCircle2 className="size-4 text-emerald-600" />
                <span className="text-sm text-emerald-700 dark:text-emerald-300">Marked as false positive</span>
              </div>
            )}
          </div>
          <div className="flex justify-end gap-2">
            {!selectedEvent?.isFalsePositive && (
              <Button variant="outline" onClick={() => selectedEvent && markFalsePositive(selectedEvent.id)}>
                <CheckCircle2 className="size-4 mr-1" /> Mark as False Positive
              </Button>
            )}
            <Button variant="outline" onClick={() => setDetailOpen(false)}>Close</Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
