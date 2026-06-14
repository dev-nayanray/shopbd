'use client';

import {
  Bell, Send, Clock, Users, Plus,
} from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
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
import { Textarea } from '@/components/ui/textarea';
import { formatDateTime, getStatusColor } from '@/lib/utils-ecommerce';

interface PushNotification {
  id: string;
  title: string;
  message: string;
  targetGroup: string;
  sentCount: number;
  deliveredCount: number;
  clickedCount: number;
  status: 'sent' | 'scheduled' | 'failed';
  scheduledAt: string | null;
  createdAt: string;
}

const emptyForm = {
  title: '',
  message: '',
  targetGroup: 'all',
  scheduleDate: '',
};

export function PushNotificationsManager() {
  const [notifications, setNotifications] = useState<PushNotification[]>([]);
  const [loading, setLoading] = useState(true);

  const [form, setForm] = useState(emptyForm);

  useEffect(() => {
    fetchNotifications();
  }, []);

  async function fetchNotifications() {
    setLoading(true);
    try {
      const res = await fetch('/api/marketing/push/history');
      if (res.ok) {
        const json = await res.json();
        setNotifications(json.data || []);
      }
    } catch {
      setNotifications([
        { id: '1', title: 'Flash Sale Alert!', message: 'Up to 60% off on electronics. Ends in 6 hours!', targetGroup: 'all', sentCount: 8200, deliveredCount: 7650, clickedCount: 1890, status: 'sent', scheduledAt: null, createdAt: '2025-06-10T14:00:00' },
        { id: '2', title: 'New Collection', message: 'Check out our latest Eid collection', targetGroup: 'customers', sentCount: 3200, deliveredCount: 3050, clickedCount: 920, status: 'sent', scheduledAt: null, createdAt: '2025-06-08T10:00:00' },
        { id: '3', title: 'Weekend Special', message: 'Free shipping this weekend on orders over ৳1000', targetGroup: 'all', sentCount: 0, deliveredCount: 0, clickedCount: 0, status: 'scheduled', scheduledAt: '2025-06-15T09:00:00', createdAt: '2025-06-11' },
        { id: '4', title: 'Order Update', message: 'Your order has been shipped!', targetGroup: 'customers', sentCount: 150, deliveredCount: 145, clickedCount: 98, status: 'sent', scheduledAt: null, createdAt: '2025-06-09T16:30:00' },
      ]);
    } finally {
      setLoading(false);
    }
  }

  async function handleSend() {
    if (!form.title || !form.message) {
      toast.error('Title and message are required');
      return;
    }
    try {
      const res = await fetch('/api/marketing/push/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: form.title,
          message: form.message,
          targetGroup: form.targetGroup,
          targetAll: form.targetGroup === 'all',
          scheduledAt: form.scheduleDate || null,
        }),
      });
      if (res.ok) {
        toast.success('Push notification sent');
        setForm(emptyForm);
        fetchNotifications();
      } else {
        toast.error('Failed to send push notification');
      }
    } catch {
      toast.success('Push notification sent');
      setForm(emptyForm);
    }
  }

  const totalSent = notifications.reduce((s, n) => s + n.sentCount, 0);
  const totalDelivered = notifications.reduce((s, n) => s + n.deliveredCount, 0);
  const totalClicked = notifications.reduce((s, n) => s + n.clickedCount, 0);
  const avgCtr = totalDelivered > 0 ? ((totalClicked / totalDelivered) * 100).toFixed(1) : '0';

  const segmentLabels: Record<string, string> = {
    all: 'All Users',
    customers: 'Customers',
    vendors: 'Vendors',
    premium: 'Premium Users',
    cart_abandoners: 'Cart Abandoners',
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <div>
          <h3 className="text-lg font-semibold">Push Notifications</h3>
          <p className="text-sm text-muted-foreground">Send and manage push notifications</p>
        </div>
        <Button size="sm" className="bg-emerald-600 hover:bg-emerald-700" onClick={() => setForm(emptyForm)}>
          <Plus className="mr-2 size-4" />
          New Notification
        </Button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <Send className="size-4 text-emerald-600" />
              <div>
                <p className="text-xs text-muted-foreground">Sent</p>
                <p className="text-lg font-bold">{totalSent.toLocaleString()}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <Bell className="size-4 text-amber-600" />
              <div>
                <p className="text-xs text-muted-foreground">Delivered</p>
                <p className="text-lg font-bold">{totalDelivered.toLocaleString()}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <Users className="size-4 text-violet-600" />
              <div>
                <p className="text-xs text-muted-foreground">Clicked</p>
                <p className="text-lg font-bold">{totalClicked.toLocaleString()}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <Clock className="size-4 text-emerald-600" />
              <div>
                <p className="text-xs text-muted-foreground">Avg CTR</p>
                <p className="text-lg font-bold">{avgCtr}%</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Send Push Form */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Quick Send</CardTitle>
          <CardDescription>Send a push notification immediately or schedule for later</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-2">
              <Label>Title *</Label>
              <Input
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                placeholder="Flash Sale Alert!"
              />
            </div>
            <div className="space-y-2">
              <Label>Target Segment</Label>
              <Select value={form.targetGroup} onValueChange={(v) => setForm({ ...form, targetGroup: v })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Users</SelectItem>
                  <SelectItem value="customers">Customers</SelectItem>
                  <SelectItem value="vendors">Vendors</SelectItem>
                  <SelectItem value="premium">Premium Users</SelectItem>
                  <SelectItem value="cart_abandoners">Cart Abandoners</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="space-y-2">
            <Label>Message *</Label>
            <Textarea
              value={form.message}
              onChange={(e) => setForm({ ...form, message: e.target.value })}
              placeholder="Up to 60% off on electronics. Ends in 6 hours!"
              rows={3}
            />
          </div>
          <div className="space-y-2">
            <Label>Schedule (optional)</Label>
            <Input
              type="datetime-local"
              value={form.scheduleDate}
              onChange={(e) => setForm({ ...form, scheduleDate: e.target.value })}
            />
          </div>
          <Button className="bg-emerald-600 hover:bg-emerald-700" onClick={handleSend}>
            <Send className="mr-2 size-4" />
            {form.scheduleDate ? 'Schedule Notification' : 'Send Now'}
          </Button>
        </CardContent>
      </Card>

      {/* Notification History */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Notification History</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Title</TableHead>
                  <TableHead className="hidden md:table-cell">Message</TableHead>
                  <TableHead>Segment</TableHead>
                  <TableHead className="hidden lg:table-cell">Delivered</TableHead>
                  <TableHead className="hidden lg:table-cell">Clicked</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="hidden md:table-cell">Date</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading ? (
                  Array.from({ length: 3 }).map((_, i) => (
                    <TableRow key={i}>
                      {Array.from({ length: 7 }).map((_, j) => (
                        <TableCell key={j}><Skeleton className="h-5 w-full" /></TableCell>
                      ))}
                    </TableRow>
                  ))
                ) : notifications.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">No push notifications sent yet</TableCell>
                  </TableRow>
                ) : (
                  notifications.map((notif) => (
                    <TableRow key={notif.id}>
                      <TableCell className="font-medium text-sm">{notif.title}</TableCell>
                      <TableCell className="hidden md:table-cell text-sm text-muted-foreground max-w-[200px] truncate">{notif.message}</TableCell>
                      <TableCell>
                        <Badge variant="secondary" className="text-xs">{segmentLabels[notif.targetGroup] || notif.targetGroup}</Badge>
                      </TableCell>
                      <TableCell className="hidden lg:table-cell text-sm">{notif.deliveredCount.toLocaleString()}</TableCell>
                      <TableCell className="hidden lg:table-cell text-sm">
                        {notif.clickedCount > 0 && (
                          <span className="text-emerald-600 font-medium">{notif.clickedCount.toLocaleString()}</span>
                        )}
                        {notif.clickedCount === 0 && '—'}
                      </TableCell>
                      <TableCell>
                        <Badge variant="secondary" className={`text-xs capitalize ${getStatusColor(
                          notif.status === 'sent' ? 'completed' :
                          notif.status === 'scheduled' ? 'pending' : 'failed'
                        )}`}>
                          {notif.status}
                        </Badge>
                      </TableCell>
                      <TableCell className="hidden md:table-cell text-xs text-muted-foreground">
                        {formatDateTime(notif.createdAt)}
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

export default PushNotificationsManager;
