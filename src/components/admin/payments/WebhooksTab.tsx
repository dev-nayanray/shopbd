'use client';

import {
  Plus,
  RefreshCw,
  RotateCcw,
  CheckCircle2,
  XCircle,
  ExternalLink,
  Loader2,
} from 'lucide-react';
import React, { useCallback, useEffect, useState } from 'react';
import { toast } from 'sonner';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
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
import { formatDateTime, getStatusColor } from '@/lib/utils-ecommerce';
import { GATEWAY_CONFIG, type WebhookEndpoint, type WebhookDelivery } from './types';

const WEBHOOK_EVENTS = [
  'payment.completed',
  'payment.failed',
  'payment.refunded',
  'payment.created',
  'order.confirmed',
  'order.cancelled',
];

const MOCK_ENDPOINTS: WebhookEndpoint[] = [
  {
    id: 'wh-1',
    url: 'https://api.shopbd.com/webhooks/stripe',
    gateway: 'stripe',
    events: ['payment.completed', 'payment.failed'],
    enabled: true,
    lastDelivery: '2025-01-15T10:30:00Z',
    successRate: 98.5,
    createdAt: '2024-12-01T00:00:00Z',
  },
  {
    id: 'wh-2',
    url: 'https://api.shopbd.com/webhooks/bkash',
    gateway: 'bkash',
    events: ['payment.completed', 'payment.refunded'],
    enabled: true,
    lastDelivery: '2025-01-15T09:15:00Z',
    successRate: 95.2,
    createdAt: '2024-12-01T00:00:00Z',
  },
  {
    id: 'wh-3',
    url: 'https://api.shopbd.com/webhooks/sslcommerz',
    gateway: 'sslcommerz',
    events: ['payment.completed'],
    enabled: false,
    lastDelivery: '2025-01-10T14:00:00Z',
    successRate: 87.3,
    createdAt: '2024-11-15T00:00:00Z',
  },
];

const MOCK_DELIVERIES: WebhookDelivery[] = [
  {
    id: 'del-1',
    webhookId: 'wh-1',
    eventType: 'payment.completed',
    statusCode: 200,
    requestPayload: '{"event":"payment.completed","paymentId":"pay_123"}',
    responsePayload: '{"received":true}',
    duration: 245,
    success: true,
    createdAt: '2025-01-15T10:30:00Z',
  },
  {
    id: 'del-2',
    webhookId: 'wh-1',
    eventType: 'payment.failed',
    statusCode: 500,
    requestPayload: '{"event":"payment.failed","paymentId":"pay_456"}',
    responsePayload: '{"error":"Internal server error"}',
    duration: 1200,
    success: false,
    createdAt: '2025-01-15T08:45:00Z',
  },
  {
    id: 'del-3',
    webhookId: 'wh-2',
    eventType: 'payment.completed',
    statusCode: 200,
    requestPayload: '{"event":"payment.completed","paymentId":"pay_789"}',
    responsePayload: '{"received":true}',
    duration: 180,
    success: true,
    createdAt: '2025-01-15T09:15:00Z',
  },
  {
    id: 'del-4',
    webhookId: 'wh-2',
    eventType: 'payment.refunded',
    statusCode: 200,
    requestPayload: '{"event":"payment.refunded","paymentId":"pay_012"}',
    responsePayload: '{"received":true}',
    duration: 320,
    success: true,
    createdAt: '2025-01-14T16:00:00Z',
  },
];

export function WebhooksTab() {
  const [endpoints, setEndpoints] = useState<WebhookEndpoint[]>([]);
  const [deliveries, setDeliveries] = useState<WebhookDelivery[]>([]);
  const [loading, setLoading] = useState(true);
  const [addDialogOpen, setAddDialogOpen] = useState(false);
  const [deliveryDialogOpen, setDeliveryDialogOpen] = useState(false);
  const [selectedDelivery, setSelectedDelivery] = useState<WebhookDelivery | null>(null);
  const [retrying, setRetrying] = useState<string | null>(null);
  const [newWebhook, setNewWebhook] = useState({
    url: '',
    gateway: '',
    events: [] as string[],
  });

  useEffect(() => {
    fetchWebhooks();
  }, []);

  async function fetchWebhooks() {
    setLoading(true);
    try {
      const res = await fetch('/api/payments/webhooks');
      if (res.ok) {
        const json = await res.json();
        setEndpoints(json.data?.endpoints || MOCK_ENDPOINTS);
        setDeliveries(json.data?.deliveries || MOCK_DELIVERIES);
      } else {
        // Fallback to mock data
        setEndpoints(MOCK_ENDPOINTS);
        setDeliveries(MOCK_DELIVERIES);
      }
    } catch {
      setEndpoints(MOCK_ENDPOINTS);
      setDeliveries(MOCK_DELIVERIES);
    } finally {
      setLoading(false);
    }
  }

  async function handleAddWebhook() {
    if (!newWebhook.url || !newWebhook.gateway || newWebhook.events.length === 0) {
      toast.error('Please fill in all required fields');
      return;
    }
    try {
      const res = await fetch('/api/payments/webhooks', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newWebhook),
      });
      if (res.ok) {
        toast.success('Webhook endpoint added');
        setAddDialogOpen(false);
        setNewWebhook({ url: '', gateway: '', events: [] });
        fetchWebhooks();
      } else {
        toast.error('Failed to add webhook');
      }
    } catch {
      toast.error('Failed to add webhook');
    }
  }

  async function handleRetry(deliveryId: string) {
    setRetrying(deliveryId);
    try {
      const delivery = deliveries.find((d) => d.id === deliveryId);
      if (!delivery) return;
      const res = await fetch('/api/payments/webhooks', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'retry', deliveryId, webhookId: delivery.webhookId }),
      });
      if (res.ok) {
        toast.success('Webhook delivery retried');
      } else {
        toast.error('Retry failed');
      }
    } catch {
      toast.error('Retry failed');
    } finally {
      setRetrying(null);
    }
  }

  const toggleEvent = useCallback((event: string) => {
    setNewWebhook((prev) => ({
      ...prev,
      events: prev.events.includes(event)
        ? prev.events.filter((e) => e !== event)
        : [...prev.events, event],
    }));
  }, []);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold">Webhook Management</h2>
          <p className="text-sm text-muted-foreground">Manage payment webhook endpoints and delivery logs</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={fetchWebhooks}>
            <RefreshCw className="mr-2 size-4" />
            Refresh
          </Button>
          <Button className="bg-emerald-600 hover:bg-emerald-700" onClick={() => setAddDialogOpen(true)}>
            <Plus className="mr-2 size-4" />
            Add Webhook
          </Button>
        </div>
      </div>

      {/* Webhook Endpoints */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Webhook Endpoints</CardTitle>
          <CardDescription>Registered webhook endpoints for payment events</CardDescription>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>URL</TableHead>
                <TableHead>Gateway</TableHead>
                <TableHead>Events</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="hidden md:table-cell">Last Delivery</TableHead>
                <TableHead className="hidden md:table-cell">Success Rate</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                Array.from({ length: 3 }).map((_, i) => (
                  <TableRow key={i}>
                    {Array.from({ length: 6 }).map((_, j) => (
                      <TableCell key={j}><Skeleton className="h-5 w-full" /></TableCell>
                    ))}
                  </TableRow>
                ))
              ) : endpoints.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                    No webhook endpoints configured
                  </TableCell>
                </TableRow>
              ) : (
                endpoints.map((ep) => {
                  const gwConfig = GATEWAY_CONFIG[ep.gateway];
                  return (
                    <TableRow key={ep.id}>
                      <TableCell className="max-w-[200px]">
                        <div className="flex items-center gap-2">
                          <ExternalLink className="size-3 text-muted-foreground shrink-0" />
                          <span className="text-sm font-mono truncate">{ep.url}</span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant="secondary" className={`text-xs capitalize ${gwConfig?.bgColor || ''} ${gwConfig?.textColor || ''}`}>
                          {ep.gateway}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <div className="flex flex-wrap gap-1">
                          {ep.events.slice(0, 2).map((ev) => (
                            <Badge key={ev} variant="outline" className="text-[10px]">
                              {ev.split('.').pop()}
                            </Badge>
                          ))}
                          {ep.events.length > 2 && (
                            <Badge variant="outline" className="text-[10px]">+{ep.events.length - 2}</Badge>
                          )}
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge
                          variant="secondary"
                          className={`text-xs ${ep.enabled ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/30 dark:text-emerald-400' : 'bg-gray-100 text-gray-700 dark:bg-gray-900/30 dark:text-gray-400'}`}
                        >
                          {ep.enabled ? 'Active' : 'Disabled'}
                        </Badge>
                      </TableCell>
                      <TableCell className="hidden md:table-cell text-sm text-muted-foreground">
                        {ep.lastDelivery ? formatDateTime(ep.lastDelivery) : '—'}
                      </TableCell>
                      <TableCell className="hidden md:table-cell">
                        <div className="flex items-center gap-1">
                          <span className={`text-sm font-medium ${ep.successRate >= 95 ? 'text-emerald-600' : ep.successRate >= 80 ? 'text-amber-600' : 'text-red-600'}`}>
                            {ep.successRate.toFixed(1)}%
                          </span>
                        </div>
                      </TableCell>
                    </TableRow>
                  );
                })
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Delivery Logs */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Delivery Log</CardTitle>
          <CardDescription>Recent webhook delivery attempts</CardDescription>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Event</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Code</TableHead>
                <TableHead className="hidden md:table-cell">Duration</TableHead>
                <TableHead className="hidden lg:table-cell">Date</TableHead>
                <TableHead className="w-[120px]">Actions</TableHead>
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
              ) : deliveries.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                    No delivery logs
                  </TableCell>
                </TableRow>
              ) : (
                deliveries.map((del) => (
                  <TableRow key={del.id}>
                    <TableCell>
                      <Badge variant="outline" className="text-xs">
                        {del.eventType}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      {del.success ? (
                        <CheckCircle2 className="size-4 text-emerald-500" />
                      ) : (
                        <XCircle className="size-4 text-red-500" />
                      )}
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant="secondary"
                        className={`text-xs ${del.statusCode < 400 ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/30 dark:text-emerald-400' : 'bg-red-100 text-red-700 dark:bg-red-950/30 dark:text-red-400'}`}
                      >
                        {del.statusCode}
                      </Badge>
                    </TableCell>
                    <TableCell className="hidden md:table-cell text-sm text-muted-foreground">
                      {del.duration}ms
                    </TableCell>
                    <TableCell className="hidden lg:table-cell text-sm text-muted-foreground">
                      {formatDateTime(del.createdAt)}
                    </TableCell>
                    <TableCell>
                      <div className="flex gap-1">
                        <Button
                          variant="ghost"
                          size="sm"
                          className="h-7 text-xs"
                          onClick={() => { setSelectedDelivery(del); setDeliveryDialogOpen(true); }}
                        >
                          View
                        </Button>
                        {!del.success && (
                          <Button
                            variant="ghost"
                            size="sm"
                            className="h-7 text-xs text-amber-600"
                            disabled={retrying === del.id}
                            onClick={() => handleRetry(del.id)}
                          >
                            {retrying === del.id ? <Loader2 className="size-3 animate-spin" /> : <RotateCcw className="size-3" />}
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

      {/* Add Webhook Dialog */}
      <Dialog open={addDialogOpen} onOpenChange={setAddDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Add Webhook Endpoint</DialogTitle>
            <DialogDescription>Register a new webhook for payment events</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>URL *</Label>
              <Input
                value={newWebhook.url}
                onChange={(e) => setNewWebhook({ ...newWebhook, url: e.target.value })}
                placeholder="https://api.example.com/webhooks/payments"
              />
            </div>
            <div className="space-y-2">
              <Label>Gateway *</Label>
              <Select value={newWebhook.gateway} onValueChange={(v) => setNewWebhook({ ...newWebhook, gateway: v })}>
                <SelectTrigger>
                  <SelectValue placeholder="Select gateway" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="stripe">Stripe</SelectItem>
                  <SelectItem value="paypal">PayPal</SelectItem>
                  <SelectItem value="bkash">bKash</SelectItem>
                  <SelectItem value="nagad">Nagad</SelectItem>
                  <SelectItem value="sslcommerz">SSLCommerz</SelectItem>
                  <SelectItem value="rocket">Rocket</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Events *</Label>
              <div className="flex flex-wrap gap-2">
                {WEBHOOK_EVENTS.map((event) => (
                  <Badge
                    key={event}
                    variant={newWebhook.events.includes(event) ? 'default' : 'outline'}
                    className={`cursor-pointer text-xs ${
                      newWebhook.events.includes(event) ? 'bg-emerald-600' : ''
                    }`}
                    onClick={() => toggleEvent(event)}
                  >
                    {event}
                  </Badge>
                ))}
              </div>
            </div>
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setAddDialogOpen(false)}>Cancel</Button>
              <Button className="bg-emerald-600 hover:bg-emerald-700" onClick={handleAddWebhook}>
                Add Webhook
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Delivery Detail Dialog */}
      <Dialog open={deliveryDialogOpen} onOpenChange={setDeliveryDialogOpen}>
        <DialogContent className="max-w-lg max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Delivery Details</DialogTitle>
            <DialogDescription>Webhook delivery request and response</DialogDescription>
          </DialogHeader>
          {selectedDelivery && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-3 text-sm">
                <div><span className="text-muted-foreground">Event:</span></div>
                <div>{selectedDelivery.eventType}</div>
                <div><span className="text-muted-foreground">Status Code:</span></div>
                <div>{selectedDelivery.statusCode}</div>
                <div><span className="text-muted-foreground">Duration:</span></div>
                <div>{selectedDelivery.duration}ms</div>
                <div><span className="text-muted-foreground">Success:</span></div>
                <div>{selectedDelivery.success ? 'Yes' : 'No'}</div>
                <div><span className="text-muted-foreground">Date:</span></div>
                <div>{formatDateTime(selectedDelivery.createdAt)}</div>
              </div>
              <div>
                <p className="text-sm font-medium mb-2">Request Payload</p>
                <pre className="text-xs bg-muted/50 rounded-lg p-3 overflow-x-auto">
                  {JSON.stringify(JSON.parse(selectedDelivery.requestPayload || '{}'), null, 2)}
                </pre>
              </div>
              {selectedDelivery.responsePayload && (
                <div>
                  <p className="text-sm font-medium mb-2">Response Payload</p>
                  <pre className="text-xs bg-muted/50 rounded-lg p-3 overflow-x-auto">
                    {JSON.stringify(JSON.parse(selectedDelivery.responsePayload || '{}'), null, 2)}
                  </pre>
                </div>
              )}
              {!selectedDelivery.success && (
                <Button
                  variant="outline"
                  className="w-full"
                  disabled={retrying === selectedDelivery.id}
                  onClick={() => { handleRetry(selectedDelivery.id); setDeliveryDialogOpen(false); }}
                >
                  <RotateCcw className="mr-2 size-4" />
                  Retry Delivery
                </Button>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}

export default WebhooksTab;
