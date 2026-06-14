'use client';

import {
  ArrowLeft,
  Mail,
  Phone,
  MapPin,
  ShoppingCart,
  Star,
  Shield,
  Calendar,
  Edit2,
  Trash2,
  Ban,
  Send,
  Trophy,
  Clock,
  Gift,
  MessageSquare,
} from 'lucide-react';
import React, { useState, useEffect } from 'react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Separator } from '@/components/ui/separator';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from '@/components/ui/table';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Textarea } from '@/components/ui/textarea';
import { formatPriceShort, formatDate, getStatusColor, timeAgo } from '@/lib/utils-ecommerce';

interface CustomerDetailProps {
  customerId: string;
  onBack: () => void;
  onRefresh: () => void;
}

interface CustomerData {
  id: string;
  name: string | null;
  email: string;
  phone: string | null;
  avatar: string | null;
  status: string;
  loyaltyPoints: number;
  referralCode: string | null;
  lastLoginAt: string | null;
  loginCount: number;
  createdAt: string;
  ordersCount: number;
  reviewsCount: number;
  wishlistCount: number;
  totalSpent: number;
  groups: Array<{ id: string; name: string; color: string; discount: number }>;
  addresses: Array<{
    id: string; label: string; firstName: string; lastName: string;
    phone: string; street: string; city: string; state: string;
    zipCode: string; country: string; isDefault: boolean;
  }>;
  orders: Array<{
    id: string; orderNumber: string; status: string; totalAmount: number;
    paymentStatus: string; createdAt: string;
    _count: { items: number };
    items: Array<{ productName: string; quantity: number; totalPrice: number; productImage: string | null }>;
  }>;
  loyaltyTransactions: Array<{
    id: string; points: number; type: string; reason: string; referenceId: string | null; createdAt: string;
  }>;
  reviews: Array<{
    id: string; rating: number; comment: string; createdAt: string; product: { name: string };
  }>;
  supportTickets: Array<{
    id: string; subject: string; status: string; priority: string; createdAt: string;
  }>;
  referralsMade: Array<{
    id: string; code: string; status: string; rewardType: string; rewardAmount: number; createdAt: string;
    referred: { id: string; name: string | null; email: string };
  }>;
  referralReceived: {
    id: string; code: string; status: string; rewardType: string; rewardAmount: number; createdAt: string;
  } | null;
}

export function CustomerProfile({ customerId, onBack, onRefresh }: CustomerDetailProps) {
  const [customer, setCustomer] = useState<CustomerData | null>(null);
  const [loading, setLoading] = useState(true);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [editName, setEditName] = useState('');
  const [editPhone, setEditPhone] = useState('');
  const [noteText, setNoteText] = useState('');
  const [notes, setNotes] = useState<Array<{ id: string; text: string; date: string }>>([]);

  useEffect(() => {
    const fetchCustomer = async () => {
      setLoading(true);
      try {
        const res = await fetch(`/api/admin/customers/${customerId}`);
        const data = await res.json();
        setCustomer(data.customer);
        if (data.customer) {
          setEditName(data.customer.name || '');
          setEditPhone(data.customer.phone || '');
        }
      } catch (err) {
        console.error('Error fetching customer:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchCustomer();
  }, [customerId]);

  const getInitials = (name: string | null) => {
    if (!name) return '?';
    return name.split(' ').map((n) => n[0]).join('').toUpperCase().slice(0, 2);
  };

  const handleStatusChange = async (newStatus: string) => {
    if (!customer) return;
    try {
      await fetch(`/api/admin/customers/${customer.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus }),
      });
      setCustomer({ ...customer, status: newStatus });
      onRefresh();
    } catch (err) {
      console.error('Error updating status:', err);
    }
  };

  const handleEditSave = async () => {
    if (!customer) return;
    try {
      await fetch(`/api/admin/customers/${customer.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: editName, phone: editPhone }),
      });
      setCustomer({ ...customer, name: editName, phone: editPhone });
      setEditDialogOpen(false);
      onRefresh();
    } catch (err) {
      console.error('Error updating customer:', err);
    }
  };

  const addNote = () => {
    if (!noteText.trim()) return;
    setNotes([{ id: Date.now().toString(), text: noteText, date: new Date().toISOString() }, ...notes]);
    setNoteText('');
  };

  if (loading) {
    return (
      <div className="space-y-4 p-4">
        <Skeleton className="h-8 w-32" />
        <div className="grid gap-4 md:grid-cols-3">
          <Skeleton className="h-48" />
          <Skeleton className="h-48" />
          <Skeleton className="h-48" />
        </div>
        <Skeleton className="h-64" />
      </div>
    );
  }

  if (!customer) {
    return (
      <div className="flex flex-col items-center justify-center py-16">
        <p className="text-muted-foreground">Customer not found</p>
        <Button variant="outline" className="mt-4" onClick={onBack}>
          <ArrowLeft className="size-4 mr-2" /> Go Back
        </Button>
      </div>
    );
  }

  const activityTimeline = [
    ...customer.orders.slice(0, 5).map((o) => ({
      id: o.id, type: 'order' as const, text: `Order ${o.orderNumber} — ${formatPriceShort(o.totalAmount)}`,
      time: o.createdAt,
    })),
    ...customer.reviews.slice(0, 3).map((r) => ({
      id: r.id, type: 'review' as const, text: `Reviewed ${r.product.name} — ${r.rating}★`,
      time: r.createdAt,
    })),
    ...customer.loyaltyTransactions.slice(0, 3).map((l) => ({
      id: l.id, type: 'loyalty' as const, text: `${l.type === 'earn' ? 'Earned' : 'Redeemed'} ${Math.abs(l.points)} pts`,
      time: l.createdAt,
    })),
  ].sort((a, b) => new Date(b.time).getTime() - new Date(a.time).getTime());

  const iconMap = {
    order: ShoppingCart,
    review: Star,
    loyalty: Trophy,
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="sm" onClick={onBack}>
          <ArrowLeft className="size-4 mr-1" /> Back
        </Button>
        <div className="flex-1" />
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={() => setEditDialogOpen(true)}>
            <Edit2 className="size-3.5 mr-1.5" /> Edit
          </Button>
          <Button variant="outline" size="sm" onClick={() => handleStatusChange(customer.status === 'active' ? 'suspended' : 'active')}>
            {customer.status === 'active' ? <Ban className="size-3.5 mr-1.5" /> : <Shield className="size-3.5 mr-1.5" />}
            {customer.status === 'active' ? 'Deactivate' : 'Activate'}
          </Button>
          <Button variant="outline" size="sm">
            <Send className="size-3.5 mr-1.5" /> Email
          </Button>
          <Button variant="outline" size="sm" className="text-destructive hover:text-destructive">
            <Trash2 className="size-3.5 mr-1.5" /> Delete
          </Button>
        </div>
      </div>

      {/* Profile Card */}
      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-1">
          <CardContent className="p-6">
            <div className="flex flex-col items-center text-center">
              <Avatar className="size-20 mb-3">
                <AvatarImage src={customer.avatar || undefined} />
                <AvatarFallback className="bg-emerald-100 dark:bg-emerald-950/30 text-emerald-700 dark:text-emerald-400 text-xl font-medium">
                  {getInitials(customer.name)}
                </AvatarFallback>
              </Avatar>
              <h2 className="text-xl font-bold">{customer.name || 'N/A'}</h2>
              <Badge variant="secondary" className={`mt-1 capitalize ${getStatusColor(customer.status)}`}>
                {customer.status}
              </Badge>
              {customer.groups.length > 0 && (
                <div className="flex flex-wrap gap-1 mt-2">
                  {customer.groups.map((g) => (
                    <Badge key={g.id} variant="outline" className="text-xs"
                      style={{ borderColor: g.color, color: g.color }}>
                      {g.name}
                    </Badge>
                  ))}
                </div>
              )}
            </div>
            <Separator className="my-4" />
            <div className="space-y-3 text-sm">
              <div className="flex items-center gap-3">
                <Mail className="size-4 text-muted-foreground" />
                <span className="text-muted-foreground">{customer.email}</span>
              </div>
              <div className="flex items-center gap-3">
                <Phone className="size-4 text-muted-foreground" />
                <span className="text-muted-foreground">{customer.phone || 'N/A'}</span>
              </div>
              <div className="flex items-center gap-3">
                <Calendar className="size-4 text-muted-foreground" />
                <span className="text-muted-foreground">Joined {formatDate(customer.createdAt)}</span>
              </div>
              <div className="flex items-center gap-3">
                <Clock className="size-4 text-muted-foreground" />
                <span className="text-muted-foreground">
                  Last login {customer.lastLoginAt ? timeAgo(customer.lastLoginAt) : 'Never'}
                </span>
              </div>
              {customer.referralCode && (
                <div className="flex items-center gap-3">
                  <Gift className="size-4 text-muted-foreground" />
                  <span className="text-muted-foreground font-mono">{customer.referralCode}</span>
                </div>
              )}
            </div>
            <Separator className="my-4" />
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-lg bg-emerald-50 dark:bg-emerald-950/20 p-3 text-center">
                <p className="text-xs text-muted-foreground">Total Spent</p>
                <p className="text-lg font-bold text-emerald-700 dark:text-emerald-400">{formatPriceShort(customer.totalSpent)}</p>
              </div>
              <div className="rounded-lg bg-amber-50 dark:bg-amber-950/20 p-3 text-center">
                <p className="text-xs text-muted-foreground">Loyalty Pts</p>
                <p className="text-lg font-bold text-amber-700 dark:text-amber-400">{customer.loyaltyPoints}</p>
              </div>
              <div className="rounded-lg bg-blue-50 dark:bg-blue-950/20 p-3 text-center">
                <p className="text-xs text-muted-foreground">Orders</p>
                <p className="text-lg font-bold text-blue-700 dark:text-blue-400">{customer.ordersCount}</p>
              </div>
              <div className="rounded-lg bg-purple-50 dark:bg-purple-950/20 p-3 text-center">
                <p className="text-xs text-muted-foreground">Logins</p>
                <p className="text-lg font-bold text-purple-700 dark:text-purple-400">{customer.loginCount}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Detail Tabs */}
        <Card className="lg:col-span-2">
          <Tabs defaultValue="orders" className="w-full">
            <CardHeader className="pb-0 px-6 pt-4">
              <TabsList className="w-full flex flex-wrap h-auto gap-1 bg-transparent p-0">
                <TabsTrigger value="orders" className="data-[state=active]:bg-emerald-100 data-[state=active]:text-emerald-700 dark:data-[state=active]:bg-emerald-950/30 dark:data-[state=active]:text-emerald-400">
                  <ShoppingCart className="size-3.5 mr-1.5" /> Orders
                </TabsTrigger>
                <TabsTrigger value="addresses" className="data-[state=active]:bg-emerald-100 data-[state=active]:text-emerald-700 dark:data-[state=active]:bg-emerald-950/30 dark:data-[state=active]:text-emerald-400">
                  <MapPin className="size-3.5 mr-1.5" /> Addresses
                </TabsTrigger>
                <TabsTrigger value="loyalty" className="data-[state=active]:bg-emerald-100 data-[state=active]:text-emerald-700 dark:data-[state=active]:bg-emerald-950/30 dark:data-[state=active]:text-emerald-400">
                  <Trophy className="size-3.5 mr-1.5" /> Loyalty
                </TabsTrigger>
                <TabsTrigger value="activity" className="data-[state=active]:bg-emerald-100 data-[state=active]:text-emerald-700 dark:data-[state=active]:bg-emerald-950/30 dark:data-[state=active]:text-emerald-400">
                  <Clock className="size-3.5 mr-1.5" /> Activity
                </TabsTrigger>
                <TabsTrigger value="notes" className="data-[state=active]:bg-emerald-100 data-[state=active]:text-emerald-700 dark:data-[state=active]:bg-emerald-950/30 dark:data-[state=active]:text-emerald-400">
                  <MessageSquare className="size-3.5 mr-1.5" /> Notes
                </TabsTrigger>
              </TabsList>
            </CardHeader>
            <CardContent className="p-6">
              {/* Purchase History */}
              <TabsContent value="orders" className="mt-0">
                {customer.orders.length === 0 ? (
                  <p className="text-center text-muted-foreground py-8">No orders yet</p>
                ) : (
                  <div className="overflow-x-auto max-h-96 overflow-y-auto">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Order #</TableHead>
                          <TableHead>Items</TableHead>
                          <TableHead>Total</TableHead>
                          <TableHead>Status</TableHead>
                          <TableHead>Payment</TableHead>
                          <TableHead>Date</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {customer.orders.map((order) => (
                          <TableRow key={order.id}>
                            <TableCell className="font-mono text-sm">{order.orderNumber}</TableCell>
                            <TableCell className="text-sm">
                              {order._count.items} item{order._count.items !== 1 ? 's' : ''}
                            </TableCell>
                            <TableCell className="font-medium text-sm">{formatPriceShort(order.totalAmount)}</TableCell>
                            <TableCell>
                              <Badge variant="secondary" className={`text-xs capitalize ${getStatusColor(order.status)}`}>
                                {order.status}
                              </Badge>
                            </TableCell>
                            <TableCell>
                              <Badge variant="secondary" className={`text-xs capitalize ${getStatusColor(order.paymentStatus)}`}>
                                {order.paymentStatus}
                              </Badge>
                            </TableCell>
                            <TableCell className="text-sm text-muted-foreground">{formatDate(order.createdAt)}</TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                )}
              </TabsContent>

              {/* Address Book */}
              <TabsContent value="addresses" className="mt-0">
                {customer.addresses.length === 0 ? (
                  <p className="text-center text-muted-foreground py-8">No addresses saved</p>
                ) : (
                  <div className="grid gap-3 sm:grid-cols-2">
                    {customer.addresses.map((addr) => (
                      <div key={addr.id} className="rounded-lg border p-4">
                        <div className="flex items-center gap-2 mb-2">
                          <MapPin className="size-4 text-emerald-600" />
                          <span className="font-medium text-sm">{addr.label}</span>
                          {addr.isDefault && (
                            <Badge variant="secondary" className="text-xs bg-emerald-100 text-emerald-700 dark:bg-emerald-950/30 dark:text-emerald-400">
                              Default
                            </Badge>
                          )}
                        </div>
                        <p className="text-sm text-muted-foreground">
                          {addr.firstName} {addr.lastName}<br />
                          {addr.street}<br />
                          {addr.city}, {addr.state} {addr.zipCode}<br />
                          {addr.country}<br />
                          {addr.phone}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </TabsContent>

              {/* Loyalty Points */}
              <TabsContent value="loyalty" className="mt-0">
                <div className="space-y-4">
                  <div className="flex items-center justify-between p-4 rounded-lg bg-amber-50 dark:bg-amber-950/20">
                    <div>
                      <p className="text-sm text-muted-foreground">Current Balance</p>
                      <p className="text-2xl font-bold text-amber-700 dark:text-amber-400">{customer.loyaltyPoints} pts</p>
                    </div>
                    <Trophy className="size-10 text-amber-500/50" />
                  </div>
                  <div className="max-h-64 overflow-y-auto">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Date</TableHead>
                          <TableHead>Type</TableHead>
                          <TableHead>Points</TableHead>
                          <TableHead>Reason</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {customer.loyaltyTransactions.map((tx) => (
                          <TableRow key={tx.id}>
                            <TableCell className="text-sm text-muted-foreground">{formatDate(tx.createdAt)}</TableCell>
                            <TableCell>
                              <Badge variant="secondary" className={`text-xs capitalize ${
                                tx.type === 'earn' ? 'bg-green-100 text-green-700 dark:bg-green-950/30 dark:text-green-400' :
                                tx.type === 'redeem' ? 'bg-orange-100 text-orange-700 dark:bg-orange-950/30 dark:text-orange-400' :
                                tx.type === 'bonus' ? 'bg-blue-100 text-blue-700 dark:bg-blue-950/30 dark:text-blue-400' :
                                'bg-gray-100 text-gray-700 dark:bg-gray-950/30 dark:text-gray-400'
                              }`}>
                                {tx.type}
                              </Badge>
                            </TableCell>
                            <TableCell className={`font-medium text-sm ${tx.points > 0 ? 'text-green-600' : 'text-red-600'}`}>
                              {tx.points > 0 ? '+' : ''}{tx.points}
                            </TableCell>
                            <TableCell className="text-sm text-muted-foreground">{tx.reason}</TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                </div>
              </TabsContent>

              {/* Activity Timeline */}
              <TabsContent value="activity" className="mt-0">
                <div className="space-y-3">
                  {activityTimeline.length === 0 ? (
                    <p className="text-center text-muted-foreground py-8">No activity yet</p>
                  ) : (
                    activityTimeline.map((item) => {
                      const Icon = iconMap[item.type] || Clock;
                      return (
                        <div key={item.id} className="flex items-start gap-3">
                          <div className="flex size-8 items-center justify-center rounded-full bg-emerald-100 dark:bg-emerald-950/30 shrink-0">
                            <Icon className="size-4 text-emerald-600 dark:text-emerald-400" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-sm">{item.text}</p>
                            <p className="text-xs text-muted-foreground">{timeAgo(item.time)}</p>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              </TabsContent>

              {/* Admin Notes */}
              <TabsContent value="notes" className="mt-0">
                <div className="space-y-3">
                  <div className="flex gap-2">
                    <Textarea
                      placeholder="Add a note about this customer..."
                      value={noteText}
                      onChange={(e) => setNoteText(e.target.value)}
                      className="min-h-[60px]"
                    />
                    <Button onClick={addNote} disabled={!noteText.trim()} className="shrink-0 self-end bg-emerald-600 hover:bg-emerald-700">
                      Add
                    </Button>
                  </div>
                  {notes.length === 0 ? (
                    <p className="text-center text-muted-foreground py-4">No notes yet</p>
                  ) : (
                    notes.map((note) => (
                      <div key={note.id} className="rounded-lg border p-3">
                        <p className="text-sm">{note.text}</p>
                        <p className="text-xs text-muted-foreground mt-1">{timeAgo(note.date)}</p>
                      </div>
                    ))
                  )}
                </div>
              </TabsContent>
            </CardContent>
          </Tabs>
        </Card>
      </div>

      {/* Edit Dialog */}
      <Dialog open={editDialogOpen} onOpenChange={setEditDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Edit Customer</DialogTitle>
            <DialogDescription>Update customer information</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium">Name</label>
              <Input value={editName} onChange={(e) => setEditName(e.target.value)} />
            </div>
            <div>
              <label className="text-sm font-medium">Phone</label>
              <Input value={editPhone} onChange={(e) => setEditPhone(e.target.value)} />
            </div>
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setEditDialogOpen(false)}>Cancel</Button>
              <Button onClick={handleEditSave} className="bg-emerald-600 hover:bg-emerald-700">Save</Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

export default CustomerProfile;
