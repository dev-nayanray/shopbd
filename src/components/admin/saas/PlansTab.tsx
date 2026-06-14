'use client';

import { Plus, Edit3, Trash2, Check, X } from 'lucide-react';
import React, { useState } from 'react';
import { toast } from 'sonner';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Textarea } from '@/components/ui/textarea';
import { formatPriceShort } from '@/lib/utils-ecommerce';
import type { PlanItem } from './types';

interface PlansTabProps {
  plans: PlanItem[];
  loading: boolean;
  onRefresh: () => void;
}

export default function PlansTab({ plans, loading, onRefresh }: PlansTabProps) {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingPlan, setEditingPlan] = useState<PlanItem | null>(null);

  // Form state
  const [formName, setFormName] = useState('');
  const [formPriceMonthly, setFormPriceMonthly] = useState('');
  const [formPriceYearly, setFormPriceYearly] = useState('');
  const [formTrial, setFormTrial] = useState('14');
  const [formFeatures, setFormFeatures] = useState('');
  const [formBillingCycle, setFormBillingCycle] = useState('monthly');

  const openCreate = () => {
    setEditingPlan(null);
    setFormName('');
    setFormPriceMonthly('');
    setFormPriceYearly('');
    setFormTrial('14');
    setFormFeatures('');
    setFormBillingCycle('monthly');
    setDialogOpen(true);
  };

  const openEdit = (plan: PlanItem) => {
    setEditingPlan(plan);
    setFormName(plan.name);
    setFormPriceMonthly(plan.priceMonthly.toString());
    setFormPriceYearly(plan.priceYearly.toString());
    setFormTrial(plan.trialDays.toString());
    setFormFeatures(plan.features.join('\n'));
    setFormBillingCycle('monthly');
    setDialogOpen(true);
  };

  const handleSave = async () => {
    if (!formName) { toast.error('Name is required'); return; }
    try {
      const payload = {
        name: formName,
        slug: formName.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
        priceMonthly: parseFloat(formPriceMonthly) || 0,
        priceYearly: parseFloat(formPriceYearly) || 0,
        trialDays: parseInt(formTrial) || 14,
        features: formFeatures.split('\n').filter(Boolean),
        billingCycle: formBillingCycle,
      };
      const url = editingPlan ? `/api/saas/plans/${editingPlan.id}` : '/api/saas/plans';
      const method = editingPlan ? 'PUT' : 'POST';
      const res = await fetch(url, { method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
      if (res.ok) { toast.success(editingPlan ? 'Plan updated' : 'Plan created'); setDialogOpen(false); onRefresh(); }
      else toast.error('Failed to save plan');
    } catch { toast.error('Failed to save plan'); }
  };

  const handleDelete = async (id: string) => {
    try {
      const res = await fetch(`/api/saas/plans/${id}`, { method: 'DELETE' });
      if (res.ok) { toast.success('Plan deleted'); onRefresh(); }
    } catch { toast.error('Failed to delete'); }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-end">
        <Button onClick={openCreate} className="bg-emerald-600 hover:bg-emerald-700">
          <Plus className="h-4 w-4 mr-2" /> Create Plan
        </Button>
      </div>

      {/* Plan Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {plans.map((plan) => (
          <Card key={plan.id} className={`relative ${plan.name === 'Professional' ? 'border-emerald-500 border-2' : ''}`}>
            {plan.name === 'Professional' && (
              <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                <Badge className="bg-emerald-600">Popular</Badge>
              </div>
            )}
            <CardHeader className="text-center pb-2">
              <CardTitle className="text-lg capitalize">{plan.name}</CardTitle>
              <CardDescription>{plan.description || `${plan.name} plan`}</CardDescription>
            </CardHeader>
            <CardContent className="text-center space-y-4">
              <div>
                <p className="text-3xl font-bold text-emerald-600">{formatPriceShort(plan.priceMonthly)}</p>
                <p className="text-sm text-muted-foreground">/month</p>
                <p className="text-xs text-muted-foreground">{formatPriceShort(plan.priceYearly)}/year</p>
              </div>
              <div className="space-y-2 text-left">
                {plan.features.slice(0, 5).map((f, i) => (
                  <div key={i} className="flex items-center gap-2 text-sm">
                    <Check className="h-4 w-4 text-emerald-500 shrink-0" />
                    <span>{f}</span>
                  </div>
                ))}
                {plan.features.length > 5 && (
                  <p className="text-xs text-muted-foreground">+{plan.features.length - 5} more features</p>
                )}
              </div>
              <div className="flex items-center justify-between text-sm text-muted-foreground pt-2 border-t">
                <span>{plan.tenantCount} tenants</span>
                <span>{plan.trialDays} day trial</span>
              </div>
              <div className="flex gap-2">
                <Button variant="outline" size="sm" className="flex-1" onClick={() => openEdit(plan)}>
                  <Edit3 className="h-4 w-4 mr-1" /> Edit
                </Button>
                <Button variant="outline" size="sm" onClick={() => handleDelete(plan.id)}>
                  <Trash2 className="h-4 w-4 text-red-500" />
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Feature Comparison Matrix */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Feature Comparison Matrix</CardTitle>
          <CardDescription>Compare features across plans</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Feature</TableHead>
                  {plans.map((plan) => (
                    <TableHead key={plan.id} className="text-center capitalize">{plan.name}</TableHead>
                  ))}
                </TableRow>
              </TableHeader>
              <TableBody>
                {['Products', 'Orders/month', 'Storage', 'Custom Domain', 'Priority Support', 'API Access'].map((feature) => (
                  <TableRow key={feature}>
                    <TableCell className="font-medium">{feature}</TableCell>
                    {plans.map((plan) => {
                      const limit = plan.limits[feature.toLowerCase().replace(/[/-\s]/g, '')] || plan.limits[feature.toLowerCase().replace(/[^a-z]/g, '')];
                      return (
                        <TableCell key={plan.id} className="text-center">
                          {typeof limit === 'number' ? limit.toLocaleString() : plan.features.some(f => f.toLowerCase().includes(feature.toLowerCase().split(' ')[0])) ? (
                            <Check className="h-4 w-4 text-emerald-500 mx-auto" />
                          ) : (
                            <X className="h-4 w-4 text-gray-300 mx-auto" />
                          )}
                        </TableCell>
                      );
                    })}
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {/* Create/Edit Plan Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>{editingPlan ? 'Edit Plan' : 'Create Plan'}</DialogTitle>
            <DialogDescription>{editingPlan ? 'Update plan details' : 'Add a new subscription plan'}</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Plan Name</Label>
              <Input value={formName} onChange={(e) => setFormName(e.target.value)} placeholder="e.g., Professional" />
            </div>
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label>Monthly Price (BDT)</Label>
                <Input type="number" value={formPriceMonthly} onChange={(e) => setFormPriceMonthly(e.target.value)} placeholder="0" />
              </div>
              <div className="space-y-2">
                <Label>Yearly Price (BDT)</Label>
                <Input type="number" value={formPriceYearly} onChange={(e) => setFormPriceYearly(e.target.value)} placeholder="0" />
              </div>
            </div>
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label>Trial Days</Label>
                <Input type="number" value={formTrial} onChange={(e) => setFormTrial(e.target.value)} placeholder="14" />
              </div>
              <div className="space-y-2">
                <Label>Billing Cycle</Label>
                <Select value={formBillingCycle} onValueChange={setFormBillingCycle}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="monthly">Monthly</SelectItem>
                    <SelectItem value="yearly">Yearly</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="space-y-2">
              <Label>Features (one per line)</Label>
              <Textarea value={formFeatures} onChange={(e) => setFormFeatures(e.target.value)} placeholder="Up to 100 products&#10;50GB storage&#10;Custom domain" rows={5} />
            </div>
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setDialogOpen(false)}>Cancel</Button>
              <Button onClick={handleSave} className="bg-emerald-600 hover:bg-emerald-700">{editingPlan ? 'Update' : 'Create'}</Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
