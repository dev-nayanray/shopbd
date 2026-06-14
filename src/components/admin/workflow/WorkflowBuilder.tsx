'use client';

import {
  Zap, Filter, Timer, RotateCcw, GitMerge, ArrowRight, XCircle, Save, MousePointerClick,
} from 'lucide-react';
import React, { useState } from 'react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Separator } from '@/components/ui/separator';
import { Textarea } from '@/components/ui/textarea';

const stepIcons: Record<string, React.ElementType> = { condition: Filter, action: Zap, delay: Timer, loop: RotateCcw, parallel: GitMerge, trigger: MousePointerClick };
const stepColors: Record<string, string> = {
  condition: 'bg-blue-100 text-blue-700 dark:bg-blue-950/30 dark:text-blue-300',
  action: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/30 dark:text-emerald-300',
  delay: 'bg-yellow-100 text-yellow-700 dark:bg-yellow-950/30 dark:text-yellow-300',
  loop: 'bg-purple-100 text-purple-700 dark:bg-purple-950/30 dark:text-purple-300',
  parallel: 'bg-orange-100 text-orange-700 dark:bg-orange-950/30 dark:text-orange-300',
  trigger: 'bg-sky-100 text-sky-700 dark:bg-sky-950/30 dark:text-sky-300',
};

const triggers = [
  { value: 'order.created', label: 'Order Created' }, { value: 'payment.received', label: 'Payment Received' },
  { value: 'inventory.low', label: 'Low Stock' }, { value: 'review.posted', label: 'Review Posted' },
  { value: 'customer.created', label: 'New Customer' }, { value: 'custom', label: 'Custom Event' },
];

interface BuilderStep { type: string; name: string; config: string; }

export function WorkflowBuilder() {
  const [form, setForm] = useState<Record<string, string>>({});
  const [steps, setSteps] = useState<BuilderStep[]>([]);

  const addStep = (type: string = 'action') => setSteps([...steps, { type, name: type === 'condition' ? 'New Condition' : 'New Step', config: '{}' }]);
  const removeStep = (i: number) => setSteps(steps.filter((_, j) => j !== i));
  const updateStep = (i: number, field: string, value: string) => { const u = [...steps]; u[i] = { ...u[i], [field]: value }; setSteps(u); };

  const handleSave = async () => {
    try {
      await fetch('/api/workflow/workflows', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...form, trigger: JSON.stringify({ event: form.trigger || 'custom' }), steps: steps.map((s, i) => ({ ...s, order: i })) }),
      });
      toast.success('Workflow created & activated'); setForm({}); setSteps([]);
    } catch { toast.error('Failed to create workflow'); }
  };

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader><CardTitle className="text-sm">Workflow Builder</CardTitle><CardDescription>Design your workflow: Trigger → Conditions → Actions</CardDescription></CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div><Label>Workflow Name</Label><Input value={form.name || ''} onChange={e => setForm({ ...form, name: e.target.value })} placeholder="My Workflow" /></div>
            <div><Label>Trigger Event</Label>
              <Select value={form.trigger || ''} onValueChange={v => setForm({ ...form, trigger: v })}>
                <SelectTrigger><SelectValue placeholder="Select trigger" /></SelectTrigger>
                <SelectContent>{triggers.map(t => <SelectItem key={t.value} value={t.value}>{t.label}</SelectItem>)}</SelectContent>
              </Select>
            </div>
          </div>
          <div><Label>Description</Label><Textarea value={form.description || ''} onChange={e => setForm({ ...form, description: e.target.value })} placeholder="What does this workflow do?" /></div>
          <Separator />

          <div className="flex items-center justify-between">
            <h3 className="text-sm font-medium">Steps ({steps.length})</h3>
            <div className="flex items-center gap-2">
              <Button variant="outline" size="sm" onClick={() => addStep('action')}><Zap className="size-3 mr-1" /> Action</Button>
              <Button variant="outline" size="sm" onClick={() => addStep('condition')}><Filter className="size-3 mr-1" /> Condition</Button>
              <Button variant="outline" size="sm" onClick={() => addStep('delay')}><Timer className="size-3 mr-1" /> Delay</Button>
            </div>
          </div>

          {steps.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground text-sm border-2 border-dashed rounded-lg">Add steps to build your workflow</div>
          ) : (
            <div className="space-y-2">
              {steps.map((step, i) => {
                const Icon = stepIcons[step.type] || Zap;
                const color = stepColors[step.type] || stepColors.action;
                return (
                  <div key={i} className="relative">
                    {i > 0 && <div className="flex justify-center my-1"><ArrowRight className="size-4 text-muted-foreground rotate-90" /></div>}
                    <div className="flex items-center gap-3 p-3 rounded-lg border bg-card">
                      <div className={`p-2 rounded-lg ${color} shrink-0`}><Icon className="size-4" /></div>
                      <div className="flex-1 grid grid-cols-1 sm:grid-cols-3 gap-2">
                        <div><Label className="text-xs">Name</Label><Input value={step.name} onChange={e => updateStep(i, 'name', e.target.value)} className="h-8 text-sm" /></div>
                        <div><Label className="text-xs">Type</Label>
                          <Select value={step.type} onValueChange={v => updateStep(i, 'type', v)}>
                            <SelectTrigger className="h-8 text-sm"><SelectValue /></SelectTrigger>
                            <SelectContent>{['condition','action','delay','loop','parallel'].map(t => <SelectItem key={t} value={t}>{t.charAt(0).toUpperCase()+t.slice(1)}</SelectItem>)}</SelectContent>
                          </Select>
                        </div>
                        <div><Label className="text-xs">Config (JSON)</Label><Input value={step.config} onChange={e => updateStep(i, 'config', e.target.value)} className="h-8 text-sm font-mono" /></div>
                      </div>
                      <Button variant="ghost" size="sm" className="text-red-600 shrink-0" onClick={() => removeStep(i)}><XCircle className="size-4" /></Button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => { setSteps([]); setForm({}); }}>Reset</Button>
            <Button onClick={handleSave} disabled={!form.name || steps.length === 0}><Save className="size-4 mr-1" /> Save & Activate</Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

export default WorkflowBuilder;
