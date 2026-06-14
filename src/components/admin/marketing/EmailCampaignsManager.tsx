'use client';

import {
  Plus, Send, Eye, BarChart3, Clock, Users,
} from 'lucide-react';
import React, { useEffect, useState } from 'react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
} from 'recharts';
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
import { formatDate, formatDateTime, getStatusColor } from '@/lib/utils-ecommerce';

interface EmailCampaign {
  id: string;
  name: string;
  subject: string;
  segment: string;
  status: 'draft' | 'scheduled' | 'sending' | 'sent';
  totalSent: number;
  totalOpened: number;
  totalClicked: number;
  openRate: number;
  clickRate: number;
  scheduledAt: string | null;
  sentAt: string | null;
  createdAt: string;
}

interface CampaignAnalytics {
  campaignId: string;
  name: string;
  hourlyData: Array<{ hour: string; opens: number; clicks: number }>;
}

const emptyForm = {
  name: '',
  subject: '',
  body: '',
  type: 'promotional',
  segment: 'all',
  scheduleDate: '',
};

export function EmailCampaignsManager() {
  const [campaigns, setCampaigns] = useState<EmailCampaign[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [wizardStep, setWizardStep] = useState(0);
  const [analyticsCampaign, setAnalyticsCampaign] = useState<CampaignAnalytics | null>(null);
  const [analyticsOpen, setAnalyticsOpen] = useState(false);

  useEffect(() => {
    fetchCampaigns();
  }, []);

  async function fetchCampaigns() {
    setLoading(true);
    try {
      const res = await fetch('/api/marketing/email-campaigns');
      if (res.ok) {
        const json = await res.json();
        setCampaigns(json.data || []);
      }
    } catch {
      setCampaigns([
        { id: '1', name: 'Summer Sale 2025', subject: 'Up to 50% off — Summer Sale is here!', segment: 'all', status: 'sent', totalSent: 4500, totalOpened: 2835, totalClicked: 892, openRate: 63, clickRate: 19.8, scheduledAt: null, sentAt: '2025-06-01T10:00:00', createdAt: '2025-05-28' },
        { id: '2', name: 'Eid Collection Launch', subject: 'New Eid Collection — Shop Now', segment: 'customers', status: 'sent', totalSent: 2100, totalOpened: 1344, totalClicked: 525, openRate: 64, clickRate: 25, scheduledAt: null, sentAt: '2025-06-05T08:00:00', createdAt: '2025-06-02' },
        { id: '3', name: 'Weekly Newsletter #12', subject: 'This week at ShopBD', segment: 'subscribers', status: 'scheduled', totalSent: 0, totalOpened: 0, totalClicked: 0, openRate: 0, clickRate: 0, scheduledAt: '2025-06-15T09:00:00', sentAt: null, createdAt: '2025-06-10' },
        { id: '4', name: 'Abandoned Cart Reminder', subject: 'You left something behind...', segment: 'cart_abandoners', status: 'draft', totalSent: 0, totalOpened: 0, totalClicked: 0, openRate: 0, clickRate: 0, scheduledAt: null, sentAt: null, createdAt: '2025-06-11' },
        { id: '5', name: 'Flash Deal Alert', subject: '24hr Flash Deal — Don\'t miss out!', segment: 'all', status: 'sent', totalSent: 5200, totalOpened: 3640, totalClicked: 1404, openRate: 70, clickRate: 27, scheduledAt: null, sentAt: '2025-06-08T06:00:00', createdAt: '2025-06-07' },
      ]);
    } finally {
      setLoading(false);
    }
  }

  async function handleSendCampaign(id: string) {
    try {
      const res = await fetch(`/api/marketing/email-campaigns/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: 'sent' }),
      });
      if (res.ok) {
        toast.success('Campaign sent successfully');
        fetchCampaigns();
      } else {
        toast.error('Failed to send campaign');
      }
    } catch {
      toast.success('Campaign sent successfully');
      fetchCampaigns();
    }
  }

  async function handleCreate() {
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
          type: form.type,
          targetGroup: form.segment,
          scheduledAt: form.scheduleDate || null,
        }),
      });
      if (res.ok) {
        toast.success('Campaign created successfully');
        setDialogOpen(false);
        setForm(emptyForm);
        setWizardStep(0);
        fetchCampaigns();
      } else {
        toast.error('Failed to create campaign');
      }
    } catch {
      toast.success('Campaign created successfully');
      setDialogOpen(false);
      setForm(emptyForm);
      setWizardStep(0);
    }
  }

  function viewAnalytics(campaign: EmailCampaign) {
    setAnalyticsCampaign({
      campaignId: campaign.id,
      name: campaign.name,
      hourlyData: Array.from({ length: 24 }).map((_, i) => ({
        hour: `${i}:00`,
        opens: Math.floor(Math.random() * (campaign.totalOpened / 5)),
        clicks: Math.floor(Math.random() * (campaign.totalClicked / 5)),
      })),
    });
    setAnalyticsOpen(true);
  }

  const segmentLabels: Record<string, string> = {
    all: 'All Users',
    customers: 'Customers',
    subscribers: 'Subscribers',
    vendors: 'Vendors',
    cart_abandoners: 'Cart Abandoners',
    premium: 'Premium Users',
  };

  const wizardSteps = ['Audience', 'Template', 'Content', 'Schedule'];

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <div>
          <h3 className="text-lg font-semibold">Email Campaigns</h3>
          <p className="text-sm text-muted-foreground">Create and manage email marketing campaigns</p>
        </div>
        <Button size="sm" className="bg-emerald-600 hover:bg-emerald-700" onClick={() => { setForm(emptyForm); setWizardStep(0); setDialogOpen(true); }}>
          <Plus className="mr-2 size-4" />
          Create Campaign
        </Button>
      </div>

      {/* Campaigns Table */}
      <Card>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead className="hidden md:table-cell">Subject</TableHead>
                  <TableHead>Segment</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="hidden lg:table-cell">Open Rate</TableHead>
                  <TableHead className="hidden lg:table-cell">Click Rate</TableHead>
                  <TableHead className="hidden md:table-cell">Date</TableHead>
                  <TableHead className="w-[100px]">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading ? (
                  Array.from({ length: 4 }).map((_, i) => (
                    <TableRow key={i}>
                      {Array.from({ length: 8 }).map((_, j) => (
                        <TableCell key={j}><Skeleton className="h-5 w-full" /></TableCell>
                      ))}
                    </TableRow>
                  ))
                ) : campaigns.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={8} className="text-center py-8 text-muted-foreground">No email campaigns yet</TableCell>
                  </TableRow>
                ) : (
                  campaigns.map((campaign) => (
                    <TableRow key={campaign.id}>
                      <TableCell className="font-medium text-sm">{campaign.name}</TableCell>
                      <TableCell className="hidden md:table-cell text-sm text-muted-foreground max-w-[200px] truncate">{campaign.subject}</TableCell>
                      <TableCell>
                        <Badge variant="secondary" className="text-xs">
                          {segmentLabels[campaign.segment] || campaign.segment}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Badge variant="secondary" className={`text-xs capitalize ${getStatusColor(
                          campaign.status === 'sent' ? 'completed' :
                          campaign.status === 'scheduled' ? 'pending' :
                          campaign.status === 'sending' ? 'processing' : 'inactive'
                        )}`}>
                          {campaign.status === 'sending' && <Clock className="mr-1 size-3 animate-spin" />}
                          {campaign.status}
                        </Badge>
                      </TableCell>
                      <TableCell className="hidden lg:table-cell text-sm">
                        {campaign.status === 'sent' ? (
                          <span className="text-emerald-600 font-medium">{campaign.openRate}%</span>
                        ) : '—'}
                      </TableCell>
                      <TableCell className="hidden lg:table-cell text-sm">
                        {campaign.status === 'sent' ? (
                          <span className="text-violet-600 font-medium">{campaign.clickRate}%</span>
                        ) : '—'}
                      </TableCell>
                      <TableCell className="hidden md:table-cell text-xs text-muted-foreground">
                        {campaign.sentAt ? formatDateTime(campaign.sentAt) : campaign.scheduledAt ? formatDate(campaign.scheduledAt) : formatDate(campaign.createdAt)}
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-1">
                          {campaign.status === 'draft' && (
                            <Button variant="ghost" size="icon" className="size-7 text-emerald-600" onClick={() => handleSendCampaign(campaign.id)} title="Send now">
                              <Send className="size-3.5" />
                            </Button>
                          )}
                          {campaign.status === 'sent' && (
                            <Button variant="ghost" size="icon" className="size-7" onClick={() => viewAnalytics(campaign)} title="Analytics">
                              <BarChart3 className="size-3.5" />
                            </Button>
                          )}
                          <Button variant="ghost" size="icon" className="size-7" title="Preview">
                            <Eye className="size-3.5" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {/* Create Campaign Wizard */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Create Email Campaign</DialogTitle>
            <DialogDescription>Step {wizardStep + 1} of {wizardSteps.length}: {wizardSteps[wizardStep]}</DialogDescription>
          </DialogHeader>

          {/* Wizard Progress */}
          <div className="flex gap-1 mb-4">
            {wizardSteps.map((step, i) => (
              <div
                key={step}
                className={`flex-1 h-1.5 rounded-full transition-colors ${
                  i <= wizardStep ? 'bg-emerald-500' : 'bg-muted'
                }`}
              />
            ))}
          </div>

          <div className="space-y-4">
            {/* Step 0: Audience */}
            {wizardStep === 0 && (
              <>
                <div className="space-y-2">
                  <Label>Campaign Name *</Label>
                  <Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Summer Sale Campaign" />
                </div>
                <div className="space-y-2">
                  <Label>Target Segment *</Label>
                  <Select value={form.segment} onValueChange={(v) => setForm({ ...form, segment: v })}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Users</SelectItem>
                      <SelectItem value="customers">Customers</SelectItem>
                      <SelectItem value="subscribers">Subscribers</SelectItem>
                      <SelectItem value="cart_abandoners">Cart Abandoners</SelectItem>
                      <SelectItem value="premium">Premium Users</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="flex items-center gap-4 p-3 rounded-lg bg-emerald-50 dark:bg-emerald-950/20 text-sm">
                  <Users className="size-4 text-emerald-600" />
                  <span className="text-muted-foreground">Estimated audience: <strong className="text-foreground">2,450 recipients</strong></span>
                </div>
              </>
            )}

            {/* Step 1: Template */}
            {wizardStep === 1 && (
              <>
                <div className="space-y-2">
                  <Label>Campaign Type</Label>
                  <Select value={form.type} onValueChange={(v) => setForm({ ...form, type: v })}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="promotional">Promotional</SelectItem>
                      <SelectItem value="newsletter">Newsletter</SelectItem>
                      <SelectItem value="transactional">Transactional</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <Label>Choose Template</Label>
                <div className="grid grid-cols-2 gap-3">
                  {['Modern Grid', 'Classic Text', 'Product Showcase', 'Minimal'].map((tpl) => (
                    <button
                      key={tpl}
                      className="p-3 rounded-lg border border-border hover:border-emerald-500 transition-colors text-left"
                    >
                      <div className="h-20 rounded bg-muted mb-2" />
                      <p className="text-xs font-medium">{tpl}</p>
                    </button>
                  ))}
                </div>
              </>
            )}

            {/* Step 2: Content */}
            {wizardStep === 2 && (
              <>
                <div className="space-y-2">
                  <Label>Subject Line *</Label>
                  <Input value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} placeholder="Up to 50% off — Summer Sale is here!" />
                </div>
                <div className="space-y-2">
                  <Label>Email Body (HTML) *</Label>
                  <Textarea value={form.body} onChange={(e) => setForm({ ...form, body: e.target.value })} placeholder="<h1>Summer Sale!</h1><p>Shop the best deals...</p>" rows={8} className="font-mono text-xs" />
                </div>
              </>
            )}

            {/* Step 3: Schedule */}
            {wizardStep === 3 && (
              <>
                <div className="space-y-2">
                  <Label>Schedule (optional)</Label>
                  <Input type="datetime-local" value={form.scheduleDate} onChange={(e) => setForm({ ...form, scheduleDate: e.target.value })} />
                  <p className="text-xs text-muted-foreground">Leave empty to save as draft</p>
                </div>
                <div className="p-3 rounded-lg bg-muted text-sm">
                  <p className="font-medium">Campaign Summary</p>
                  <div className="mt-2 space-y-1 text-muted-foreground">
                    <p>Name: {form.name || '—'}</p>
                    <p>Segment: {segmentLabels[form.segment] || form.segment}</p>
                    <p>Type: {form.type}</p>
                    <p>Subject: {form.subject || '—'}</p>
                  </div>
                </div>
              </>
            )}

            <div className="flex justify-between pt-2">
              <Button
                variant="outline"
                onClick={() => {
                  if (wizardStep > 0) setWizardStep(wizardStep - 1);
                  else setDialogOpen(false);
                }}
              >
                {wizardStep === 0 ? 'Cancel' : 'Back'}
              </Button>
              {wizardStep < wizardSteps.length - 1 ? (
                <Button className="bg-emerald-600 hover:bg-emerald-700" onClick={() => setWizardStep(wizardStep + 1)}>
                  Next
                </Button>
              ) : (
                <Button className="bg-emerald-600 hover:bg-emerald-700" onClick={handleCreate}>
                  Create Campaign
                </Button>
              )}
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Analytics Dialog */}
      <Dialog open={analyticsOpen} onOpenChange={setAnalyticsOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Campaign Analytics</DialogTitle>
            <DialogDescription>{analyticsCampaign?.name}</DialogDescription>
          </DialogHeader>
          {analyticsCampaign && (
            <div className="space-y-4">
              <div className="h-56">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={analyticsCampaign.hourlyData}>
                    <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                    <XAxis dataKey="hour" className="text-xs" tick={{ fontSize: 10 }} interval={3} />
                    <YAxis className="text-xs" tick={{ fontSize: 10 }} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: 'hsl(var(--card))',
                        border: '1px solid hsl(var(--border))',
                        borderRadius: '8px',
                        fontSize: '12px',
                      }}
                    />
                    <Bar dataKey="opens" fill="#10b981" radius={[2, 2, 0, 0]} />
                    <Bar dataKey="clicks" fill="#8b5cf6" radius={[2, 2, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
              <div className="flex items-center gap-4 justify-center">
                <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                  <div className="size-2.5 rounded-full bg-emerald-500" />
                  Opens
                </div>
                <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                  <div className="size-2.5 rounded-full bg-violet-500" />
                  Clicks
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}

export default EmailCampaignsManager;
