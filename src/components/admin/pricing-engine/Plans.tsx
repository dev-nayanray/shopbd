'use client';

import { Crown, Check, Star, Users } from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';

interface Plan {
  id: string; name: string; displayName: string; description: string | null;
  price: number; annualPrice: number | null; trialDays: number;
  features: string[]; limits: Record<string, number>; subscribers: number;
  status: string; color: string;
}

const PLAN_COLORS = {
  free: 'border-gray-300 dark:border-gray-700',
  starter: 'border-blue-300 dark:border-blue-700',
  growth: 'border-emerald-300 dark:border-emerald-700',
  pro: 'border-amber-300 dark:border-amber-700',
  enterprise: 'border-purple-300 dark:border-purple-700',
};

const PLAN_BADGES = {
  free: 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300',
  starter: 'bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-300',
  growth: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300',
  pro: 'bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300',
  enterprise: 'bg-purple-100 text-purple-700 dark:bg-purple-950 dark:text-purple-300',
};

export function Plans() {
  const [plans, setPlans] = useState<Plan[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const res = await fetch('/api/phase6/pricing');
        if (res.ok) { const d = await res.json(); setPlans(d.plans || d.data || []); }
      } catch { /* silent */ }
      if (plans.length === 0) setPlans(MOCK_PLANS);
      setLoading(false);
    })();
  }, []);

  if (loading) return <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">{Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} className="h-72 w-full" />)}</div>;

  return (
    <div className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
        {plans.map(plan => (
          <Card key={plan.id} className={`relative ${PLAN_COLORS[plan.name as keyof typeof PLAN_COLORS] || ''} ${plan.name === 'growth' ? 'ring-2 ring-emerald-500' : ''}`}>
            {plan.name === 'growth' && <Badge className="absolute -top-2 left-1/2 -translate-x-1/2 bg-emerald-600 text-white">Popular</Badge>}
            <CardHeader className="text-center pb-2">
              <Badge className={PLAN_BADGES[plan.name as keyof typeof PLAN_BADGES] || PLAN_BADGES.free}>{plan.displayName}</Badge>
              <div className="mt-3">
                <span className="text-3xl font-bold">৳{plan.price.toLocaleString()}</span>
                <span className="text-sm text-muted-foreground">/mo</span>
              </div>
              {plan.annualPrice && <p className="text-xs text-emerald-600">৳{plan.annualPrice.toLocaleString()}/yr (save {Math.round((1 - plan.annualPrice / (plan.price * 12)) * 100)}%)</p>}
              {plan.trialDays > 0 && <p className="text-xs text-muted-foreground">{plan.trialDays}-day free trial</p>}
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex items-center justify-between text-sm"><span className="text-muted-foreground">Subscribers</span><span className="font-medium flex items-center gap-1"><Users className="size-3" />{plan.subscribers}</span></div>
              <div className="space-y-1.5">
                <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Features</p>
                {plan.features.slice(0, 6).map((f, i) => (
                  <div key={i} className="flex items-center gap-2 text-sm"><Check className="size-3.5 text-emerald-500 shrink-0" /><span className="truncate">{f}</span></div>
                ))}
                {plan.features.length > 6 && <p className="text-xs text-muted-foreground">+{plan.features.length - 6} more</p>}
              </div>
              <Button className={`w-full ${plan.name === 'growth' ? 'bg-emerald-600 hover:bg-emerald-700' : ''}`} variant={plan.name === 'growth' ? 'default' : 'outline'}>Edit Plan</Button>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}

const MOCK_PLANS: Plan[] = [
  { id: '1', name: 'free', displayName: 'Free', description: 'Get started', price: 0, annualPrice: null, trialDays: 0, features: ['Up to 50 products', 'Basic analytics', 'Single user', 'Email support', '1 storefront', 'BDT currency'], limits: { products: 50, orders: 100 }, subscribers: 1240, status: 'active', color: 'gray' },
  { id: '2', name: 'starter', displayName: 'Starter', description: 'For small shops', price: 990, annualPrice: 9900, trialDays: 14, features: ['500 products', 'Advanced analytics', '5 users', 'Priority support', 'Custom domain', 'Multi-currency'], limits: { products: 500, orders: 1000 }, subscribers: 856, status: 'active', color: 'blue' },
  { id: '3', name: 'growth', displayName: 'Growth', description: 'For growing businesses', price: 2490, annualPrice: 24900, trialDays: 14, features: ['5,000 products', 'Pro analytics', '25 users', '24/7 support', 'Multi-store', 'API access', 'Custom integrations'], limits: { products: 5000, orders: 10000 }, subscribers: 432, status: 'active', color: 'emerald' },
  { id: '4', name: 'pro', displayName: 'Pro', description: 'For large operations', price: 4990, annualPrice: 49900, trialDays: 30, features: ['Unlimited products', 'Enterprise analytics', '100 users', 'Dedicated support', 'White label', 'Full API', 'Custom features', 'SLA guarantee'], limits: { products: -1, orders: -1 }, subscribers: 187, status: 'active', color: 'amber' },
  { id: '5', name: 'enterprise', displayName: 'Enterprise', description: 'Custom solutions', price: 0, annualPrice: null, trialDays: 0, features: ['Everything in Pro', 'Custom development', 'Unlimited users', 'On-premise option', 'Dedicated manager', 'Custom SLA', 'Multi-region'], limits: {}, subscribers: 23, status: 'active', color: 'purple' },
];

export default Plans;
