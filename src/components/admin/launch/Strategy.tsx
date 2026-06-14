'use client';

import { Calendar, Users, AlertTriangle, Target, Plus } from 'lucide-react';
import React, { useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Progress } from '@/components/ui/progress';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

interface Milestone {
  id: string; name: string; date: string; owner: string; status: 'done' | 'in-progress' | 'upcoming';
}

interface Risk {
  id: string; name: string; likelihood: 'low' | 'medium' | 'high'; impact: 'low' | 'medium' | 'high'; mitigation: string;
}

const statusColor = {
  'done': 'bg-emerald-50 dark:bg-emerald-950/30 text-emerald-700 dark:text-emerald-400',
  'in-progress': 'bg-amber-50 dark:bg-amber-950/30 text-amber-700 dark:text-amber-400',
  'upcoming': 'bg-muted text-muted-foreground',
};

const initialMilestones: Milestone[] = [
  { id: '1', name: 'Feature freeze', date: '2024-07-01', owner: 'Tech Lead', status: 'done' },
  { id: '2', name: 'QA testing complete', date: '2024-07-15', owner: 'QA Team', status: 'in-progress' },
  { id: '3', name: 'Content review', date: '2024-07-20', owner: 'Content Mgr', status: 'in-progress' },
  { id: '4', name: 'Marketing campaign launch', date: '2024-08-01', owner: 'Marketing Lead', status: 'upcoming' },
  { id: '5', name: 'Soft launch (beta)', date: '2024-08-05', owner: 'Product Mgr', status: 'upcoming' },
  { id: '6', name: 'Go-live', date: '2024-08-15', owner: 'CEO', status: 'upcoming' },
];

const initialRisks: Risk[] = [
  { id: '1', name: 'Payment gateway integration delays', likelihood: 'medium', impact: 'high', mitigation: 'Pre-integrated fallback gateway' },
  { id: '2', name: 'Insufficient QA coverage', likelihood: 'medium', impact: 'medium', mitigation: 'Extend QA by 1 week, add automated tests' },
  { id: '3', name: 'Vendor onboarding slow', likelihood: 'high', impact: 'medium', mitigation: 'Dedicated onboarding team & templates' },
  { id: '4', name: 'Server capacity on launch day', likelihood: 'low', impact: 'high', mitigation: 'Auto-scaling + CDN pre-warming' },
];

const riskColor = { low: 'text-emerald-600', medium: 'text-amber-600', high: 'text-red-600' };

export function Strategy() {
  const [milestones] = useState<Milestone[]>(initialMilestones);
  const [risks] = useState<Risk[]>(initialRisks);
  const [open, setOpen] = useState(false);

  const done = milestones.filter((m) => m.status === 'done').length;

  return (
    <div className="space-y-6">
      {/* Timeline / Milestones */}
      <Card>
        <CardHeader className="pb-2">
          <div className="flex items-center justify-between">
            <CardTitle className="text-base flex items-center gap-2"><Calendar className="size-4 text-emerald-600" /> Milestones</CardTitle>
            <span className="text-xs text-muted-foreground">{done}/{milestones.length} complete</span>
          </div>
        </CardHeader>
        <CardContent>
          <Progress value={(done / milestones.length) * 100} className="h-2 mb-4" />
          <div className="space-y-3">
            {milestones.map((m) => (
              <div key={m.id} className="flex items-center gap-3 text-sm">
                <div className={`size-2.5 rounded-full shrink-0 ${m.status === 'done' ? 'bg-emerald-500' : m.status === 'in-progress' ? 'bg-amber-500' : 'bg-muted-foreground/30'}`} />
                <div className="flex-1 min-w-0">
                  <p className={`font-medium ${m.status === 'done' ? 'line-through text-muted-foreground' : ''}`}>{m.name}</p>
                  <p className="text-xs text-muted-foreground">{m.date} · {m.owner}</p>
                </div>
                <Badge variant="secondary" className={statusColor[m.status]}>{m.status}</Badge>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Team Assignments */}
      <Card>
        <CardHeader className="pb-2"><CardTitle className="text-base flex items-center gap-2"><Users className="size-4 text-blue-600" /> Team Assignments</CardTitle></CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {['Tech Lead', 'QA Team', 'Content Mgr', 'Marketing Lead', 'Product Mgr', 'CEO'].map((role) => {
              const items = milestones.filter((m) => m.owner === role);
              return (
                <div key={role} className="rounded-lg border p-3 space-y-1">
                  <p className="text-sm font-medium">{role}</p>
                  <p className="text-xs text-muted-foreground">{items.length} milestone(s)</p>
                  <Progress value={(items.filter((i) => i.status === 'done').length / items.length) * 100} className="h-1.5" />
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Risk Register */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-base flex items-center gap-2"><AlertTriangle className="size-4 text-amber-500" /> Risk Register</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {risks.map((r) => (
            <div key={r.id} className="rounded-lg border p-3 space-y-1">
              <div className="flex items-center justify-between">
                <p className="text-sm font-medium">{r.name}</p>
                <div className="flex gap-2 text-xs">
                  <span>L: <span className={`font-medium ${riskColor[r.likelihood]}`}>{r.likelihood}</span></span>
                  <span>I: <span className={`font-medium ${riskColor[r.impact]}`}>{r.impact}</span></span>
                </div>
              </div>
              <p className="text-xs text-muted-foreground">Mitigation: {r.mitigation}</p>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}

export default Strategy;
