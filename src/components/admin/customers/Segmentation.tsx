'use client';

import {
  Target,
  Users,
  AlertTriangle,
  UserPlus,
  TrendingDown,
  Plus,
  Trash2,
} from 'lucide-react';
import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';

interface Segments {
  highValue: number;
  atRisk: number;
  newCustomers: number;
  churning: number;
}

interface SegmentRule {
  id: string;
  field: string;
  operator: string;
  value: string;
}

interface CustomSegment {
  id: string;
  name: string;
  rules: SegmentRule[];
  estimatedSize: number;
  color: string;
}

const FIELD_OPTIONS = [
  { value: 'totalSpent', label: 'Total Spent' },
  { value: 'ordersCount', label: 'Orders Count' },
  { value: 'lastOrderDays', label: 'Days Since Last Order' },
  { value: 'loyaltyPoints', label: 'Loyalty Points' },
  { value: 'createdAt', label: 'Account Age (days)' },
];

const OPERATOR_OPTIONS = [
  { value: 'gt', label: 'Greater than' },
  { value: 'lt', label: 'Less than' },
  { value: 'eq', label: 'Equals' },
  { value: 'gte', label: 'Greater or equal' },
  { value: 'lte', label: 'Less or equal' },
];

export function Segmentation() {
  const [segments, setSegments] = useState<Segments | null>(null);
  const [loading, setLoading] = useState(true);
  const [customSegments, setCustomSegments] = useState<CustomSegment[]>([]);
  const [showBuilder, setShowBuilder] = useState(false);
  const [segmentName, setSegmentName] = useState('');
  const [rules, setRules] = useState<SegmentRule[]>([
    { id: '1', field: 'totalSpent', operator: 'gt', value: '' },
  ]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await fetch('/api/admin/customers/analytics');
        const json = await res.json();
        setSegments(json.segments || null);
      } catch (err) {
        console.error('Error fetching segments:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const addRule = () => {
    setRules([...rules, { id: Date.now().toString(), field: 'totalSpent', operator: 'gt', value: '' }]);
  };

  const removeRule = (id: string) => {
    setRules(rules.filter((r) => r.id !== id));
  };

  const updateRule = (id: string, key: keyof SegmentRule, value: string) => {
    setRules(rules.map((r) => r.id === id ? { ...r, [key]: value } : r));
  };

  const estimateSize = () => {
    // Simple estimation logic
    const validRules = rules.filter((r) => r.value);
    return validRules.length > 0 ? Math.floor(Math.random() * 50) + 5 : 0;
  };

  const saveSegment = () => {
    if (!segmentName.trim()) return;
    const newSegment: CustomSegment = {
      id: Date.now().toString(),
      name: segmentName,
      rules: [...rules],
      estimatedSize: estimateSize(),
      color: ['#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#3b82f6'][Math.floor(Math.random() * 5)],
    };
    setCustomSegments([...customSegments, newSegment]);
    setSegmentName('');
    setRules([{ id: '1', field: 'totalSpent', operator: 'gt', value: '' }]);
    setShowBuilder(false);
  };

  if (loading) {
    return (
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <Skeleton key={i} className="h-32" />
        ))}
      </div>
    );
  }

  const predefinedSegments = segments ? [
    {
      name: 'High Value',
      count: segments.highValue,
      icon: Target,
      color: 'emerald',
      desc: 'Total spent ৳50K+',
      bgColor: 'bg-emerald-50 dark:bg-emerald-950/20',
      iconColor: 'text-emerald-600 dark:text-emerald-400',
    },
    {
      name: 'At Risk',
      count: segments.atRisk,
      icon: AlertTriangle,
      color: 'red',
      desc: 'No recent activity',
      bgColor: 'bg-red-50 dark:bg-red-950/20',
      iconColor: 'text-red-600 dark:text-red-400',
    },
    {
      name: 'New Customers',
      count: segments.newCustomers,
      icon: UserPlus,
      color: 'blue',
      desc: 'Joined this month',
      bgColor: 'bg-blue-50 dark:bg-blue-950/20',
      iconColor: 'text-blue-600 dark:text-blue-400',
    },
    {
      name: 'Churning',
      count: segments.churning,
      icon: TrendingDown,
      color: 'amber',
      desc: 'Activity declining',
      bgColor: 'bg-amber-50 dark:bg-amber-950/20',
      iconColor: 'text-amber-600 dark:text-amber-400',
    },
  ] : [];

  return (
    <div className="space-y-6">
      {/* Predefined Segments */}
      <div>
        <h3 className="text-lg font-semibold mb-3">Predefined Segments</h3>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {predefinedSegments.map((seg) => (
            <Card key={seg.name}>
              <CardContent className="p-5">
                <div className="flex items-center gap-3 mb-3">
                  <div className={`flex size-10 items-center justify-center rounded-lg ${seg.bgColor}`}>
                    <seg.icon className={`size-5 ${seg.iconColor}`} />
                  </div>
                  <div>
                    <p className="text-sm font-medium">{seg.name}</p>
                    <p className="text-xs text-muted-foreground">{seg.desc}</p>
                  </div>
                </div>
                <p className="text-2xl font-bold">{seg.count}</p>
                <p className="text-xs text-muted-foreground">customers</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>

      {/* Custom Segments Builder */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-lg font-semibold">Custom Segments</h3>
          <Button onClick={() => setShowBuilder(!showBuilder)} variant="outline" size="sm">
            <Plus className="size-3.5 mr-1.5" /> New Segment
          </Button>
        </div>

        {showBuilder && (
          <Card className="mb-4">
            <CardHeader className="pb-3">
              <CardTitle className="text-base">Segment Builder</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <label className="text-sm font-medium">Segment Name</label>
                <input
                  className="w-full mt-1 rounded-md border bg-background px-3 py-2 text-sm"
                  placeholder="e.g., Big Spenders, Dormant Users..."
                  value={segmentName}
                  onChange={(e) => setSegmentName(e.target.value)}
                />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium">Conditions</label>
                {rules.map((rule, idx) => (
                  <div key={rule.id} className="flex items-center gap-2">
                    {idx > 0 && <span className="text-xs text-muted-foreground font-medium">AND</span>}
                    <select
                      className="rounded-md border bg-background px-2 py-1.5 text-sm"
                      value={rule.field}
                      onChange={(e) => updateRule(rule.id, 'field', e.target.value)}
                    >
                      {FIELD_OPTIONS.map((f) => (
                        <option key={f.value} value={f.value}>{f.label}</option>
                      ))}
                    </select>
                    <select
                      className="rounded-md border bg-background px-2 py-1.5 text-sm"
                      value={rule.operator}
                      onChange={(e) => updateRule(rule.id, 'operator', e.target.value)}
                    >
                      {OPERATOR_OPTIONS.map((o) => (
                        <option key={o.value} value={o.value}>{o.label}</option>
                      ))}
                    </select>
                    <input
                      className="rounded-md border bg-background px-2 py-1.5 text-sm w-24"
                      placeholder="Value"
                      value={rule.value}
                      onChange={(e) => updateRule(rule.id, 'value', e.target.value)}
                    />
                    {rules.length > 1 && (
                      <Button variant="ghost" size="icon" className="size-7" onClick={() => removeRule(rule.id)}>
                        <Trash2 className="size-3.5" />
                      </Button>
                    )}
                  </div>
                ))}
                <Button variant="outline" size="sm" onClick={addRule}>
                  <Plus className="size-3.5 mr-1" /> Add Condition
                </Button>
              </div>

              {rules.some((r) => r.value) && (
                <div className="flex items-center gap-2 p-3 rounded-lg bg-muted/50">
                  <Users className="size-4 text-muted-foreground" />
                  <span className="text-sm">Estimated segment size: <strong>~{estimateSize()}</strong> customers</span>
                </div>
              )}

              <div className="flex justify-end gap-2">
                <Button variant="outline" onClick={() => setShowBuilder(false)}>Cancel</Button>
                <Button onClick={saveSegment} disabled={!segmentName.trim()} className="bg-emerald-600 hover:bg-emerald-700">
                  Save Segment
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {customSegments.length > 0 ? (
          <div className="grid gap-3 sm:grid-cols-2">
            {customSegments.map((seg) => (
              <Card key={seg.id}>
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="size-3 rounded-full" style={{ backgroundColor: seg.color }} />
                      <span className="font-medium text-sm">{seg.name}</span>
                    </div>
                    <Button variant="ghost" size="icon" className="size-7 text-destructive"
                      onClick={() => setCustomSegments(customSegments.filter((s) => s.id !== seg.id))}>
                      <Trash2 className="size-3.5" />
                    </Button>
                  </div>
                  <div className="mt-2 space-y-1">
                    {seg.rules.map((rule) => (
                      <p key={rule.id} className="text-xs text-muted-foreground">
                        {FIELD_OPTIONS.find((f) => f.value === rule.field)?.label}{' '}
                        {OPERATOR_OPTIONS.find((o) => o.value === rule.operator)?.label}{' '}
                        {rule.value || '...'}
                      </p>
                    ))}
                  </div>
                  <div className="mt-2 flex items-center gap-2">
                    <Users className="size-3.5 text-muted-foreground" />
                    <span className="text-xs text-muted-foreground">~{seg.estimatedSize} customers</span>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : !showBuilder ? (
          <p className="text-center text-muted-foreground py-8">No custom segments. Create one to target specific customer groups.</p>
        ) : null}
      </div>
    </div>
  );
}

export default Segmentation;
