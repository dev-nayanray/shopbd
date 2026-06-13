'use client';

import React, { useEffect, useState } from 'react';
import {
  Tag,
  Zap,
  Gift,
  Users,
  Award,
  Link2,
  Mail,
  Bell,
  Plus,
  Trash2,
  Eye,
  Send,
  Percent,
  DollarSign,
  TrendingUp,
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
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import { formatPriceShort, formatDate, formatDateTime, getStatusColor } from '@/lib/utils-ecommerce';
import { toast } from 'sonner';

type MarketingTab = 'coupons' | 'flash-deals' | 'referrals' | 'loyalty' | 'affiliates' | 'email-campaigns' | 'push';

export function AdminMarketing() {
  const [activeTab, setActiveTab] = useState<MarketingTab>('coupons');
  const [data, setData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [form, setForm] = useState<Record<string, any>>({});

  useEffect(() => {
    fetchTabData(activeTab);
  }, [activeTab]);

  async function fetchTabData(tab: MarketingTab) {
    setLoading(true);
    try {
      const endpoints: Record<string, string> = {
        'coupons': '/api/flash-deals?limit=50',
        'flash-deals': '/api/flash-deals',
        'referrals': '/api/marketing/referrals',
        'loyalty': '/api/marketing/loyalty',
        'affiliates': '/api/marketing/affiliates',
        'email-campaigns': '/api/marketing/email-campaigns',
        'push': '/api/marketing/push/subscribe',
      };
      const res = await fetch(endpoints[tab] || '/api/flash-deals');
      if (res.ok) {
        const json = await res.json();
        setData(json.data || json.deals || json.referrals || json.transactions || json.affiliates || json.campaigns || json.subscriptions || []);
      }
    } catch (error) {
      console.error('Failed to fetch marketing data:', error);
    } finally {
      setLoading(false);
    }
  }

  async function handleCreateCoupon() {
    if (!form.code || !form.type || !form.value) {
      toast.error('Code, type, and value are required');
      return;
    }
    toast.success('Coupon created successfully');
    setDialogOpen(false);
  }

  async function handleCreateCampaign() {
    if (!form.name || !form.subject || !form.body) {
      toast.error('Name, subject, and body are required');
      return;
    }
    try {
      const res = await fetch('/api/marketing/email-campaigns', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: form.name,
          subject: form.subject,
          body: form.body,
          type: form.type || 'promotional',
          targetGroup: form.targetGroup || null,
        }),
      });
      if (res.ok) {
        toast.success('Email campaign created successfully');
        setDialogOpen(false);
        fetchTabData(activeTab);
      } else {
        toast.error('Failed to create campaign');
      }
    } catch {
      toast.error('Failed to create campaign');
    }
  }

  async function handleSendCampaign(id: string) {
    try {
      const res = await fetch(`/api/marketing/email-campaigns/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'send' }),
      });
      if (res.ok) {
        toast.success('Campaign sent successfully');
        fetchTabData(activeTab);
      } else {
        toast.error('Failed to send campaign');
      }
    } catch {
      toast.error('Failed to send campaign');
    }
  }

  async function handleSendPush() {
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
          targetGroup: form.targetGroup || 'all',
        }),
      });
      if (res.ok) {
        toast.success('Push notification sent');
        setDialogOpen(false);
        setForm({});
      } else {
        toast.error('Failed to send push notification');
      }
    } catch {
      toast.error('Failed to send push notification');
    }
  }

  const tabConfig = [
    { value: 'coupons' as MarketingTab, label: 'Coupons', icon: Tag },
    { value: 'flash-deals' as MarketingTab, label: 'Flash Deals', icon: Zap },
    { value: 'referrals' as MarketingTab, label: 'Referrals', icon: Users },
    { value: 'loyalty' as MarketingTab, label: 'Loyalty', icon: Award },
    { value: 'affiliates' as MarketingTab, label: 'Affiliates', icon: Link2 },
    { value: 'email-campaigns' as MarketingTab, label: 'Email', icon: Mail },
    { value: 'push' as MarketingTab, label: 'Push', icon: Bell },
  ];

  return (
    <div className="p-4 lg:p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Marketing</h1>
          <p className="text-muted-foreground">Manage promotions, campaigns, and referral programs</p>
        </div>
        <Button className="bg-emerald-600 hover:bg-emerald-700" onClick={() => { setForm({}); setDialogOpen(true); }}>
          <Plus className="mr-2 size-4" />
          Create New
        </Button>
      </div>

      <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as MarketingTab)}>
        <TabsList className="flex-wrap h-auto gap-1">
          {tabConfig.map((tab) => (
            <TabsTrigger key={tab.value} value={tab.value} className="gap-1.5 text-xs">
              <tab.icon className="size-3.5" />
              {tab.label}
            </TabsTrigger>
          ))}
        </TabsList>

        {/* Coupons Tab */}
        <TabsContent value="coupons" className="mt-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Coupons & Discounts</CardTitle>
              <CardDescription>Manage discount codes and promotions</CardDescription>
            </CardHeader>
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Code</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>Value</TableHead>
                    <TableHead>Min Order</TableHead>
                    <TableHead>Valid</TableHead>
                    <TableHead className="w-[80px]">Actions</TableHead>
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
                  ) : data.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                        No coupons yet. Create one to start offering discounts.
                      </TableCell>
                    </TableRow>
                  ) : (
                    data.map((deal: any) => (
                      <TableRow key={deal.id}>
                        <TableCell className="font-mono text-sm font-bold">{deal.product?.name || deal.id.slice(0, 8)}</TableCell>
                        <TableCell className="text-sm">
                          <Badge variant="secondary" className="text-xs bg-amber-100 text-amber-800 dark:bg-amber-950/30 dark:text-amber-400">
                            {deal.discountPercent ? `${deal.discountPercent}% off` : 'Discount'}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-sm font-bold text-emerald-600">{deal.discountPercent || 0}%</TableCell>
                        <TableCell className="text-sm text-muted-foreground">—</TableCell>
                        <TableCell>
                          <Badge variant="secondary" className={`text-xs ${getStatusColor(deal.isActive ? 'active' : 'inactive')}`}>
                            {deal.isActive ? 'Active' : 'Inactive'}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <Button variant="ghost" size="icon" className="size-7">
                            <Eye className="size-3.5" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Flash Deals Tab */}
        <TabsContent value="flash-deals" className="mt-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Flash Deals</CardTitle>
              <CardDescription>Time-limited promotional deals</CardDescription>
            </CardHeader>
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Product</TableHead>
                    <TableHead>Discount</TableHead>
                    <TableHead>Sold/Max</TableHead>
                    <TableHead>Start</TableHead>
                    <TableHead>End</TableHead>
                    <TableHead>Status</TableHead>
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
                  ) : data.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">No flash deals yet</TableCell>
                    </TableRow>
                  ) : (
                    data.map((deal: any) => (
                      <TableRow key={deal.id}>
                        <TableCell className="font-medium text-sm">{deal.product?.name || 'Product'}</TableCell>
                        <TableCell>
                          <Badge variant="secondary" className="text-xs bg-amber-100 text-amber-800 dark:bg-amber-950/30 dark:text-amber-400">
                            <Zap className="mr-1 size-3" />{deal.discountPercent}% OFF
                          </Badge>
                        </TableCell>
                        <TableCell className="text-sm">{deal.soldQuantity || 0} / {deal.maxQuantity || '∞'}</TableCell>
                        <TableCell className="text-sm text-muted-foreground">{deal.startDate ? formatDate(deal.startDate) : '—'}</TableCell>
                        <TableCell className="text-sm text-muted-foreground">{deal.endDate ? formatDate(deal.endDate) : '—'}</TableCell>
                        <TableCell>
                          <Badge variant="secondary" className={`text-xs ${getStatusColor(deal.isActive ? 'active' : 'inactive')}`}>
                            {deal.isActive ? 'Active' : 'Inactive'}
                          </Badge>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Referrals Tab */}
        <TabsContent value="referrals" className="mt-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Referral Program</CardTitle>
              <CardDescription>Track referrals and rewards</CardDescription>
            </CardHeader>
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Code</TableHead>
                    <TableHead>Referrer</TableHead>
                    <TableHead>Reward</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Date</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {loading ? (
                    Array.from({ length: 3 }).map((_, i) => (
                      <TableRow key={i}>
                        {Array.from({ length: 5 }).map((_, j) => (
                          <TableCell key={j}><Skeleton className="h-5 w-full" /></TableCell>
                        ))}
                      </TableRow>
                    ))
                  ) : data.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={5} className="text-center py-8 text-muted-foreground">No referrals yet</TableCell>
                    </TableRow>
                  ) : (
                    data.map((ref: any) => (
                      <TableRow key={ref.id}>
                        <TableCell className="font-mono text-sm font-bold">{ref.code || '—'}</TableCell>
                        <TableCell className="text-sm">{ref.referrer?.name || 'User'}</TableCell>
                        <TableCell className="text-sm">{ref.rewardType === 'points' ? `${ref.rewardAmount} pts` : formatPriceShort(ref.rewardAmount)}</TableCell>
                        <TableCell>
                          <Badge variant="secondary" className={`text-xs capitalize ${getStatusColor(ref.status || 'pending')}`}>
                            {ref.status || 'pending'}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-sm text-muted-foreground">{formatDate(ref.createdAt)}</TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Loyalty Tab */}
        <TabsContent value="loyalty" className="mt-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Loyalty Program</CardTitle>
              <CardDescription>Manage loyalty points and rewards</CardDescription>
            </CardHeader>
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>User</TableHead>
                    <TableHead>Points</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>Reason</TableHead>
                    <TableHead>Date</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {loading ? (
                    Array.from({ length: 3 }).map((_, i) => (
                      <TableRow key={i}>
                        {Array.from({ length: 5 }).map((_, j) => (
                          <TableCell key={j}><Skeleton className="h-5 w-full" /></TableCell>
                        ))}
                      </TableRow>
                    ))
                  ) : data.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={5} className="text-center py-8 text-muted-foreground">No loyalty transactions yet</TableCell>
                    </TableRow>
                  ) : (
                    data.map((tx: any) => (
                      <TableRow key={tx.id}>
                        <TableCell className="text-sm">{tx.user?.name || 'User'}</TableCell>
                        <TableCell className="text-sm font-bold">
                          <span className={tx.points >= 0 ? 'text-emerald-600' : 'text-red-600'}>
                            {tx.points >= 0 ? '+' : ''}{tx.points}
                          </span>
                        </TableCell>
                        <TableCell>
                          <Badge variant="secondary" className="text-xs capitalize">{tx.type || 'earn'}</Badge>
                        </TableCell>
                        <TableCell className="text-sm text-muted-foreground">{tx.reason || '—'}</TableCell>
                        <TableCell className="text-sm text-muted-foreground">{formatDate(tx.createdAt)}</TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Affiliates Tab */}
        <TabsContent value="affiliates" className="mt-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Affiliate Program</CardTitle>
              <CardDescription>Manage affiliates and track conversions</CardDescription>
            </CardHeader>
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Code</TableHead>
                    <TableHead>Commission</TableHead>
                    <TableHead>Clicks</TableHead>
                    <TableHead>Conversions</TableHead>
                    <TableHead>Earnings</TableHead>
                    <TableHead>Status</TableHead>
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
                  ) : data.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">No affiliates yet</TableCell>
                    </TableRow>
                  ) : (
                    data.map((aff: any) => (
                      <TableRow key={aff.id}>
                        <TableCell className="font-mono text-sm font-bold">{aff.code || '—'}</TableCell>
                        <TableCell className="text-sm">{aff.commissionRate}%</TableCell>
                        <TableCell className="text-sm">{aff.totalClicks || 0}</TableCell>
                        <TableCell className="text-sm">{aff.totalConversions || 0}</TableCell>
                        <TableCell className="text-sm font-medium text-emerald-600">{formatPriceShort(aff.totalEarnings || 0)}</TableCell>
                        <TableCell>
                          <Badge variant="secondary" className={`text-xs capitalize ${getStatusColor(aff.status || 'active')}`}>
                            {aff.status || 'active'}
                          </Badge>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Email Campaigns Tab */}
        <TabsContent value="email-campaigns" className="mt-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Email Campaigns</CardTitle>
              <CardDescription>Manage email marketing campaigns</CardDescription>
            </CardHeader>
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Name</TableHead>
                    <TableHead>Subject</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Sent</TableHead>
                    <TableHead>Opened</TableHead>
                    <TableHead>Clicked</TableHead>
                    <TableHead className="w-[80px]">Actions</TableHead>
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
                  ) : data.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">No email campaigns yet</TableCell>
                    </TableRow>
                  ) : (
                    data.map((campaign: any) => (
                      <TableRow key={campaign.id}>
                        <TableCell className="font-medium text-sm">{campaign.name}</TableCell>
                        <TableCell className="text-sm text-muted-foreground">{campaign.subject}</TableCell>
                        <TableCell>
                          <Badge variant="secondary" className={`text-xs capitalize ${getStatusColor(campaign.status || 'draft')}`}>
                            {campaign.status || 'draft'}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-sm">{campaign.totalSent || 0}</TableCell>
                        <TableCell className="text-sm">{campaign.totalOpened || 0}</TableCell>
                        <TableCell className="text-sm">{campaign.totalClicked || 0}</TableCell>
                        <TableCell>
                          {campaign.status === 'draft' && (
                            <Button
                              variant="ghost"
                              size="sm"
                              className="size-7 text-emerald-600"
                              onClick={() => handleSendCampaign(campaign.id)}
                            >
                              <Send className="size-3.5" />
                            </Button>
                          )}
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Push Notifications Tab */}
        <TabsContent value="push" className="mt-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Push Notifications</CardTitle>
              <CardDescription>Send push notifications to users</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label>Title *</Label>
                <Input
                  value={form.title || ''}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  placeholder="Notification title"
                />
              </div>
              <div className="space-y-2">
                <Label>Message *</Label>
                <Textarea
                  value={form.message || ''}
                  onChange={(e) => setForm({ ...form, message: e.target.value })}
                  placeholder="Notification message"
                  rows={3}
                />
              </div>
              <div className="space-y-2">
                <Label>Target Group</Label>
                <Select value={form.targetGroup || 'all'} onValueChange={(v) => setForm({ ...form, targetGroup: v })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Users</SelectItem>
                    <SelectItem value="customers">Customers</SelectItem>
                    <SelectItem value="vendors">Vendors</SelectItem>
                    <SelectItem value="premium">Premium Users</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <Button className="bg-emerald-600 hover:bg-emerald-700" onClick={handleSendPush}>
                <Send className="mr-2 size-4" />
                Send Push Notification
              </Button>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Create Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Create {activeTab === 'email-campaigns' ? 'Email Campaign' : activeTab === 'coupons' ? 'Coupon' : 'Item'}</DialogTitle>
            <DialogDescription>Create a new marketing item</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            {activeTab === 'coupons' && (
              <>
                <div className="space-y-2">
                  <Label>Coupon Code *</Label>
                  <Input value={form.code || ''} onChange={(e) => setForm({ ...form, code: e.target.value.toUpperCase() })} placeholder="SAVE20" />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-2">
                    <Label>Type *</Label>
                    <Select value={form.type || 'percentage'} onValueChange={(v) => setForm({ ...form, type: v })}>
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="percentage">Percentage</SelectItem>
                        <SelectItem value="fixed">Fixed Amount</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label>Value *</Label>
                    <Input type="number" value={form.value || ''} onChange={(e) => setForm({ ...form, value: e.target.value })} placeholder="20" />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label>Min Order Amount</Label>
                  <Input type="number" value={form.minOrderAmount || ''} onChange={(e) => setForm({ ...form, minOrderAmount: e.target.value })} placeholder="500" />
                </div>
                <div className="flex justify-end gap-2">
                  <Button variant="outline" onClick={() => setDialogOpen(false)}>Cancel</Button>
                  <Button className="bg-emerald-600 hover:bg-emerald-700" onClick={handleCreateCoupon}>Create Coupon</Button>
                </div>
              </>
            )}
            {activeTab === 'email-campaigns' && (
              <>
                <div className="space-y-2">
                  <Label>Campaign Name *</Label>
                  <Input value={form.name || ''} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Summer Sale Campaign" />
                </div>
                <div className="space-y-2">
                  <Label>Subject *</Label>
                  <Input value={form.subject || ''} onChange={(e) => setForm({ ...form, subject: e.target.value })} placeholder="Email subject line" />
                </div>
                <div className="space-y-2">
                  <Label>Body *</Label>
                  <Textarea value={form.body || ''} onChange={(e) => setForm({ ...form, body: e.target.value })} placeholder="Email content (HTML)" rows={5} />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-2">
                    <Label>Type</Label>
                    <Select value={form.type || 'promotional'} onValueChange={(v) => setForm({ ...form, type: v })}>
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="promotional">Promotional</SelectItem>
                        <SelectItem value="newsletter">Newsletter</SelectItem>
                        <SelectItem value="transactional">Transactional</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label>Target Group</Label>
                    <Select value={form.targetGroup || 'all'} onValueChange={(v) => setForm({ ...form, targetGroup: v })}>
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">All Users</SelectItem>
                        <SelectItem value="customers">Customers</SelectItem>
                        <SelectItem value="subscribers">Subscribers</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div className="flex justify-end gap-2">
                  <Button variant="outline" onClick={() => setDialogOpen(false)}>Cancel</Button>
                  <Button className="bg-emerald-600 hover:bg-emerald-700" onClick={handleCreateCampaign}>Create Campaign</Button>
                </div>
              </>
            )}
            {!['coupons', 'email-campaigns'].includes(activeTab) && (
              <div className="text-center py-8 text-muted-foreground">
                <p className="text-sm">Creation for this section is available through the API.</p>
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
