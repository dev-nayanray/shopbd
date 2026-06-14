'use client';

import {
  Plus,
  Zap,
  Filter,
  Timer,
  RotateCcw,
  GitMerge,
  ArrowRight,
  XCircle,
  Save,
  MousePointerClick,
} from 'lucide-react';
import React, { useState, useEffect } from 'react';
import { toast } from 'sonner';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/select';
import { Separator } from '@/components/ui/separator';
import { Textarea } from '@/components/ui/textarea';

const stepTypeIcons: Record<string, React.ElementType> = {
  condition: Filter,
  action: Zap,
  delay: Timer,
  loop: RotateCcw,
  parallel: GitMerge,
  trigger: MousePointerClick,
};

const stepTypeColors: Record<string, string> = {
  condition: 'bg-blue-100 text-blue-700 dark:bg-blue-950/30 dark:text-blue-300',
  action: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/30 dark:text-emerald-300',
  delay: 'bg-yellow-100 text-yellow-700 dark:bg-yellow-950/30 dark:text-yellow-300',
  loop: 'bg-purple-100 text-purple-700 dark:bg-purple-950/30 dark:text-purple-300',
  parallel: 'bg-orange-100 text-orange-700 dark:bg-orange-950/30 dark:text-orange-300',
  trigger: 'bg-sky-100 text-sky-700 dark:bg-sky-950/30 dark:text-sky-300',
};

const triggerTypes = [
  { value: 'order.created', label: 'Order Created' },
  { value: 'payment.received', label: 'Payment Received' },
  { value: 'inventory.low', label: 'Low Stock' },
  { value: 'review.posted', label: 'Review Posted' },
  { value: 'customer.created', label: 'New Customer' },
  { value: 'custom', label: 'Custom Event' },
];

const actionTypes = [
  { value: 'send_email', label: 'Send Email' },
  { value: 'update_record', label: 'Update Record' },
  { value: 'create_task', label: 'Create Task' },
  { value: 'webhook', label: 'Webhook' },
  { value: 'notification', label: 'Notification' },
];

interface BuilderStep {
  type: string;
  name: string;
  config: string;
}

export function WorkflowBuilderTab() {
  const [formData, setFormData] = useState<Record<string, string>>({});
  const [builderSteps, setBuilderSteps] = useState<BuilderStep[]>([]);

  const addStep = (type: string = 'action') => {
    setBuilderSteps([...builderSteps, { type, name: type === 'condition' ? 'New Condition' : 'New Step', config: '{}' }]);
  };

  const removeStep = (index: number) => {
    setBuilderSteps(builderSteps.filter((_, i) => i !== index));
  };

  const updateStep = (index: number, field: string, value: string) => {
    const updated = [...builderSteps];
    updated[index] = { ...updated[index], [field]: value };
    setBuilderSteps(updated);
  };

  const handleSave = async () => {
    try {
      const res = await fetch('/api/workflow/workflows', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...formData,
          trigger: JSON.stringify({ event: formData.trigger || 'custom' }),
          steps: builderSteps.map((s, i) => ({ ...s, order: i })),
        }),
      });
      await res.json();
      toast.success('Workflow created & activated');
      setFormData({});
      setBuilderSteps([]);
    } catch {
      toast.error('Failed to create workflow');
    }
  };

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <CardTitle className="text-sm">Workflow Builder</CardTitle>
          <CardDescription>Design your workflow: Trigger → Conditions → Actions</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Workflow Info */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <Label>Workflow Name</Label>
              <Input value={formData.name || ''} onChange={(e) => setFormData({ ...formData, name: e.target.value })} placeholder="My Workflow" />
            </div>
            <div>
              <Label>Trigger Event</Label>
              <Select value={formData.trigger || ''} onValueChange={(v) => setFormData({ ...formData, trigger: v })}>
                <SelectTrigger><SelectValue placeholder="Select trigger" /></SelectTrigger>
                <SelectContent>
                  {triggerTypes.map((t) => <SelectItem key={t.value} value={t.value}>{t.label}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
          </div>
          <div>
            <Label>Description</Label>
            <Textarea value={formData.description || ''} onChange={(e) => setFormData({ ...formData, description: e.target.value })} placeholder="What does this workflow do?" />
          </div>

          <Separator />

          {/* Steps Builder */}
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-medium">Steps ({builderSteps.length})</h3>
            <div className="flex items-center gap-2">
              <Button variant="outline" size="sm" onClick={() => addStep('action')}>
                <Zap className="size-3 mr-1" /> Action
              </Button>
              <Button variant="outline" size="sm" onClick={() => addStep('condition')}>
                <Filter className="size-3 mr-1" /> Condition
              </Button>
              <Button variant="outline" size="sm" onClick={() => addStep('delay')}>
                <Timer className="size-3 mr-1" /> Delay
              </Button>
            </div>
          </div>

          {builderSteps.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground text-sm border-2 border-dashed rounded-lg">
              Add steps to build your workflow
            </div>
          ) : (
            <div className="space-y-2">
              {builderSteps.map((step, index) => {
                const Icon = stepTypeIcons[step.type] || Zap;
                const colorClass = stepTypeColors[step.type] || stepTypeColors.action;
                return (
                  <div key={index} className="relative">
                    {index > 0 && (
                      <div className="flex justify-center my-1">
                        <ArrowRight className="size-4 text-muted-foreground rotate-90" />
                      </div>
                    )}
                    <div className="flex items-center gap-3 p-3 rounded-lg border bg-card">
                      <div className={`p-2 rounded-lg ${colorClass} shrink-0`}>
                        <Icon className="size-4" />
                      </div>
                      <div className="flex-1 grid grid-cols-1 sm:grid-cols-3 gap-2">
                        <div>
                          <Label className="text-xs">Name</Label>
                          <Input value={step.name} onChange={(e) => updateStep(index, 'name', e.target.value)} className="h-8 text-sm" />
                        </div>
                        <div>
                          <Label className="text-xs">Type</Label>
                          <Select value={step.type} onValueChange={(v) => updateStep(index, 'type', v)}>
                            <SelectTrigger className="h-8 text-sm"><SelectValue /></SelectTrigger>
                            <SelectContent>
                              <SelectItem value="condition">Condition</SelectItem>
                              <SelectItem value="action">Action</SelectItem>
                              <SelectItem value="delay">Delay</SelectItem>
                              <SelectItem value="loop">Loop</SelectItem>
                              <SelectItem value="parallel">Parallel</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                        <div>
                          <Label className="text-xs">Config (JSON)</Label>
                          <Input value={step.config} onChange={(e) => updateStep(index, 'config', e.target.value)} className="h-8 text-sm font-mono" />
                        </div>
                      </div>
                      <Button variant="ghost" size="sm" className="text-red-600 shrink-0" onClick={() => removeStep(index)}>
                        <XCircle className="size-4" />
                      </Button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => { setBuilderSteps([]); setFormData({}); }}>Reset</Button>
            <Button onClick={handleSave} disabled={!formData.name || builderSteps.length === 0}>
              <Save className="size-4 mr-1" /> Save & Activate
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
