'use client';

import { Wand2, CheckCircle2, Circle, ArrowRight } from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Skeleton } from '@/components/ui/skeleton';

const SETUP_STEPS = [
  { id: 'store-info', label: 'Store Information', completed: true },
  { id: 'products', label: 'Add Products', completed: true },
  { id: 'payments', label: 'Payment Setup', completed: true },
  { id: 'shipping', label: 'Shipping Config', completed: false },
  { id: 'theme', label: 'Theme Customization', completed: false },
  { id: 'launch', label: 'Go Live', completed: false },
];

export function OnboardingOverview() {
  const [loading, setLoading] = useState(true);
  const [score, setScore] = useState(0);

  useEffect(() => {
    setTimeout(() => {
      setScore(Math.round((SETUP_STEPS.filter(s => s.completed).length / SETUP_STEPS.length) * 100));
      setLoading(false);
    }, 400);
  }, []);

  if (loading) return <div className="space-y-3">{Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-24 w-full" />)}</div>;

  const completedCount = SETUP_STEPS.filter(s => s.completed).length;
  const nextStep = SETUP_STEPS.find(s => !s.completed);

  return (
    <div className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-3">
        <Card><CardContent className="flex items-center gap-3 p-4"><Wand2 className="size-8 text-emerald-500" /><div><p className="text-sm text-muted-foreground">Completion</p><p className="text-2xl font-bold">{score}%</p></div></CardContent></Card>
        <Card><CardContent className="flex items-center gap-3 p-4"><CheckCircle2 className="size-8 text-blue-500" /><div><p className="text-sm text-muted-foreground">Steps Done</p><p className="text-2xl font-bold">{completedCount}/{SETUP_STEPS.length}</p></div></CardContent></Card>
        <Card><CardContent className="flex items-center gap-3 p-4"><ArrowRight className="size-8 text-amber-500" /><div><p className="text-sm text-muted-foreground">Next Step</p><p className="text-lg font-bold">{nextStep?.label || 'All Done!'}</p></div></CardContent></Card>
      </div>
      <Card>
        <CardHeader><CardTitle className="text-base">Setup Progress</CardTitle></CardHeader>
        <CardContent>
          <Progress value={score} className="h-3 mb-4 [&>div]:bg-emerald-500" />
          <div className="space-y-2">
            {SETUP_STEPS.map(step => (
              <div key={step.id} className="flex items-center gap-3 p-2 rounded-lg hover:bg-muted/50">
                {step.completed ? <CheckCircle2 className="size-5 text-emerald-500" /> : <Circle className="size-5 text-muted-foreground" />}
                <span className={`text-sm ${step.completed ? 'font-medium' : 'text-muted-foreground'}`}>{step.label}</span>
                {step === nextStep && <Badge className="ml-auto bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300 text-xs">Next</Badge>}
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
      <Card>
        <CardHeader><CardTitle className="text-base">Quick Start Tips</CardTitle></CardHeader>
        <CardContent>
          <div className="grid gap-3 sm:grid-cols-2">
            {[
              { title: 'Add at least 10 products', desc: 'Stores with more products get 3x more sales' },
              { title: 'Set up local payment', desc: 'bKash & COD are the most popular in BD' },
              { title: 'Configure shipping zones', desc: 'Set rates for Dhaka, suburbs & national' },
              { title: 'Customize your theme', desc: 'Brand your store with logo & colors' },
            ].map((tip, i) => (
              <div key={i} className="p-3 rounded-lg bg-muted/50">
                <p className="text-sm font-medium">{tip.title}</p>
                <p className="text-xs text-muted-foreground">{tip.desc}</p>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

export default OnboardingOverview;
