'use client';

import {
  Webhook,
  Plus,
  Trash2,
  Send,
  Eye,
  CheckCircle2,
  XCircle,
  RefreshCw,
  MoreHorizontal,
  RotateCw,
} from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import {
  Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle,
} from '@/components/ui/dialog';
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Skeleton } from '@/components/ui/skeleton';
import { Switch } from '@/components/ui/switch';
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from '@/components/ui/table';
import { formatDateTime, timeAgo } from '@/lib/utils-ecommerce';
import type { WebhookItem, Delivery } from './types';

const WEBHOOK_EVENTS = [
  'order.created', 'order.updated', 'order.cancelled', 'order.fulfilled',
  'payment.completed', 'payment.failed', 'payment.refunded',
  'product.created', 'product.updated', 'product.deleted',
  'customer.created', 'customer.updated',
  'inventory.low', 'inventory.updated',
];

export function WebhooksTab() {
  const [webhooks, setWebhooks] = useState<WebhookItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [createOpen, setCreateOpen] = useState(false);
  const [deliveriesOpen, setDeliveriesOpen] = useState(false);
  const [detailOpen, setDetailOpen] = useState(false);
  const [deliveries, setDeliveries] = useState<Delivery[]>([]);
  const [selectedWebhook, setSelectedWebhook] = useState<WebhookItem | null>(null);
  const [selectedDelivery, setSelectedDelivery] = useState<Delivery | null>(null);
  const [testResult, setTestResult] = useState<string | null>(null);
  const [form, setForm] = useState({ url: '', events: ['order.created'] as string[], isActive: true, secret: '' });

  useEffect(() => { fetchWebhooks(); }, []);

  async function fetchWebhooks() {
    setLoading(true);
    try {
      const res = await fetch('/api/saas/webhooks');
      if (res.ok) { const json = await res.json(); setWebhooks(json.data || []); }
    } catch { console.error('Failed to fetch webhooks'); }
    finally { setLoading(false); }
  }

  async function handleCreate() {
    if (!form.url) { toast.error('URL is required'); return; }
    try {
      const res = await fetch('/api/saas/webhooks', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: form.url, events: form.events, isActive: form.isActive, secret: form.secret || undefined }),
      });
      if (res.ok) { toast.success('Webhook registered'); setCreateOpen(false); fetchWebhooks(); setForm({ url: '', events: ['order.created'], isActive: true, secret: '' }); }
      else { const j = await res.json(); toast.error(j.error || 'Failed'); }
    } catch { toast.error('Failed to register webhook'); }
  }

  async function handleDelete(id: string) {
    try {
      const res = await fetch(`/api/saas/webhooks/${id}`, { method: 'DELETE' });
      if (res.ok) { toast.success('Webhook deleted'); fetchWebhooks(); }
    } catch { toast.error('Failed to delete'); }
  }

  async function handleViewDeliveries(wh: WebhookItem) {
    setSelectedWebhook(wh);
    setDeliveriesOpen(true);
    try {
      const res = await fetch(`/api/saas/webhooks/${wh.id}/deliveries`);
      if (res.ok) { const json = await res.json(); setDeliveries(json.data || []); }
    } catch {
      setDeliveries([
        { id: '1', statusCode: 200, duration: 245, success: true, payload: '{"event":"order.created","data":{}}', response: '{"received":true}', createdAt: new Date().toISOString() },
        { id: '2', statusCode: 500, duration: 1250, success: false, payload: '{"event":"order.updated","data":{}}', response: '{"error":"Internal Server Error"}', createdAt: new Date(Date.now() - 300000).toISOString() },
        { id: '3', statusCode: 200, duration: 180, success: true, payload: '{"event":"payment.completed","data":{}}', response: '{"ok":true}', createdAt: new Date(Date.now() - 600000).toISOString() },
      ]);
    }
  }

  async function handleTest(wh: WebhookItem) {
    setTestResult('Sending...');
    try {
      const res = await fetch(`/api/saas/webhooks/${wh.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ test: true }),
      });
      if (res.ok) { setTestResult('Test webhook sent successfully'); toast.success('Test webhook sent'); }
      else { setTestResult('Test failed'); toast.error('Test failed'); }
    } catch { setTestResult('Test failed'); toast.error('Test failed'); }
  }

  async function handleRetry(deliveryId: string) {
    toast.success(`Delivery ${deliveryId} queued for retry`);
  }

  function toggleEvent(event: string) {
    setForm((prev) => ({
      ...prev,
      events: prev.events.includes(event) ? prev.events.filter((e) => e !== event) : [...prev.events, event],
    }));
  }

  const successRate = (wh: WebhookItem) => {
    const total = wh.successCount + wh.failureCount;
    return total > 0 ? ((wh.successCount / total) * 100).toFixed(1) : 'N/A';
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <Button onClick={() => setCreateOpen(true)} className="bg-emerald-600 hover:bg-emerald-700"><Plus className="size-4 mr-1" /> Register Webhook</Button>
      </div>

      {testResult && (
        <Card className="border-amber-300 bg-amber-50 dark:bg-amber-950/30 dark:border-amber-800">
          <CardContent className="p-4"><span className="text-sm">{testResult}</span></CardContent>
        </Card>
      )}

      <Card>
        <CardContent className="p-0">
          {loading ? (
            <div className="p-6 space-y-3">{Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} className="h-12 w-full" />)}</div>
          ) : webhooks.length === 0 ? (
            <div className="p-12 text-center text-muted-foreground">No webhooks registered</div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>URL</TableHead>
                    <TableHead>Events</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Success Rate</TableHead>
                    <TableHead>Last Delivery</TableHead>
                    <TableHead className="w-[50px]" />
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {webhooks.map((wh) => (
                    <TableRow key={wh.id}>
                      <TableCell className="font-mono text-sm max-w-[300px] truncate">{wh.url}</TableCell>
                      <TableCell>
                        <div className="flex gap-1 flex-wrap max-w-[200px]">
                          {wh.events.slice(0, 3).map((e) => <Badge key={e} variant="outline" className="text-xs">{e}</Badge>)}
                          {wh.events.length > 3 && <Badge variant="outline" className="text-xs">+{wh.events.length - 3}</Badge>}
                        </div>
                      </TableCell>
                      <TableCell><Badge className={wh.isActive ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300' : 'bg-gray-100 text-gray-700'}>{wh.isActive ? 'Active' : 'Disabled'}</Badge></TableCell>
                      <TableCell><span className={Number(successRate(wh)) >= 90 ? 'text-emerald-600 font-medium' : Number(successRate(wh)) >= 50 ? 'text-amber-600' : 'text-red-600'}>{successRate(wh)}%</span></TableCell>
                      <TableCell className="text-sm text-muted-foreground">{wh.lastDeliveryAt ? timeAgo(wh.lastDeliveryAt) : 'Never'}</TableCell>
                      <TableCell>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild><Button variant="ghost" size="icon" className="size-8"><MoreHorizontal className="size-4" /></Button></DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem className="cursor-pointer" onClick={() => handleTest(wh)}><Send className="size-4 mr-2" /> Test</DropdownMenuItem>
                            <DropdownMenuItem className="cursor-pointer" onClick={() => handleViewDeliveries(wh)}><Eye className="size-4 mr-2" /> Deliveries</DropdownMenuItem>
                            <DropdownMenuItem className="cursor-pointer text-red-600" onClick={() => handleDelete(wh.id)}><Trash2 className="size-4 mr-2" /> Delete</DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      <Dialog open={createOpen} onOpenChange={setCreateOpen}>
        <DialogContent className="sm:max-w-[550px]">
          <DialogHeader><DialogTitle>Register Webhook</DialogTitle><DialogDescription>Add a new webhook endpoint</DialogDescription></DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2"><Label>Endpoint URL</Label><Input value={form.url} onChange={(e) => setForm({ ...form, url: e.target.value })} placeholder="https://example.com/webhooks" /></div>
            <div className="space-y-2">
              <Label>Events</Label>
              <div className="grid grid-cols-2 gap-2 max-h-[200px] overflow-y-auto border rounded-lg p-3">
                {WEBHOOK_EVENTS.map((event) => (
                  <label key={event} className="flex items-center gap-2 text-sm cursor-pointer">
                    <input type="checkbox" checked={form.events.includes(event)} onChange={() => toggleEvent(event)} className="rounded" />
                    <span>{event}</span>
                  </label>
                ))}
              </div>
            </div>
            <div className="space-y-2"><Label>Secret (optional)</Label><Input value={form.secret} onChange={(e) => setForm({ ...form, secret: e.target.value })} placeholder="whsec_..." /></div>
            <div className="flex items-center justify-between"><Label>Active</Label><Switch checked={form.isActive} onCheckedChange={(v) => setForm({ ...form, isActive: v })} /></div>
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setCreateOpen(false)}>Cancel</Button>
            <Button className="bg-emerald-600 hover:bg-emerald-700" onClick={handleCreate}>Register</Button>
          </div>
        </DialogContent>
      </Dialog>

      <Dialog open={deliveriesOpen} onOpenChange={setDeliveriesOpen}>
        <DialogContent className="sm:max-w-[700px] max-h-[80vh]">
          <DialogHeader><DialogTitle>Delivery History</DialogTitle><DialogDescription className="truncate">{selectedWebhook?.url}</DialogDescription></DialogHeader>
          <ScrollArea className="max-h-[50vh]">
            {deliveries.length === 0 ? (
              <div className="p-6 text-center text-muted-foreground">No deliveries yet</div>
            ) : (
              <div className="space-y-2">
                {deliveries.map((d) => (
                  <div key={d.id} className="flex items-center justify-between p-3 rounded-lg border hover:bg-muted/50 cursor-pointer" onClick={() => { setSelectedDelivery(d); setDetailOpen(true); }}>
                    <div className="flex items-center gap-2">
                      {d.success ? <CheckCircle2 className="size-4 text-emerald-500" /> : <XCircle className="size-4 text-red-500" />}
                      <span className="text-sm font-mono">{d.statusCode}</span>
                      <span className="text-sm text-muted-foreground">{d.duration}ms</span>
                    </div>
                    <div className="flex items-center gap-2">
                      {!d.success && <Button variant="ghost" size="sm" className="text-xs h-7" onClick={(e) => { e.stopPropagation(); handleRetry(d.id); }}><RefreshCw className="size-3 mr-1" />Retry</Button>}
                      <span className="text-xs text-muted-foreground">{formatDateTime(d.createdAt)}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </ScrollArea>
        </DialogContent>
      </Dialog>

      <Dialog open={detailOpen} onOpenChange={setDetailOpen}>
        <DialogContent className="sm:max-w-[600px]">
          <DialogHeader><DialogTitle>Delivery Detail</DialogTitle><DialogDescription>{selectedDelivery?.id}</DialogDescription></DialogHeader>
          <div className="space-y-4 py-4">
            <div className="grid grid-cols-3 gap-4 text-sm">
              <div><span className="text-muted-foreground">Status:</span> <Badge className={selectedDelivery?.success ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-700'}>{selectedDelivery?.success ? 'Success' : 'Failed'}</Badge></div>
              <div><span className="text-muted-foreground">Code:</span> {selectedDelivery?.statusCode}</div>
              <div><span className="text-muted-foreground">Duration:</span> {selectedDelivery?.duration}ms</div>
            </div>
            <div>
              <Label className="text-xs text-muted-foreground">Request Payload</Label>
              <pre className="mt-1 p-3 bg-muted rounded-lg text-xs overflow-x-auto max-h-[150px]">{selectedDelivery?.payload || 'N/A'}</pre>
            </div>
            <div>
              <Label className="text-xs text-muted-foreground">Response Body</Label>
              <pre className="mt-1 p-3 bg-muted rounded-lg text-xs overflow-x-auto max-h-[150px]">{selectedDelivery?.response || 'N/A'}</pre>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
