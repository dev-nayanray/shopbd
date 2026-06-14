'use client';

import { Check, Circle, AlertOctagon, Wrench, FileText, Megaphone, Scale } from 'lucide-react';
import React, { useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';

type Category = 'Technical' | 'Content' | 'Marketing' | 'Legal';
type Priority = 'critical' | 'high' | 'normal';

interface CheckItem {
  id: string; category: Category; task: string; priority: Priority; done: boolean;
}

const catIcon: Record<Category, React.ElementType> = { Technical: Wrench, Content: FileText, Marketing: Megaphone, Legal: Scale };
const catColor: Record<Category, string> = { Technical: 'text-emerald-600', Content: 'text-amber-600', Marketing: 'text-blue-600', Legal: 'text-purple-600' };
const priBadge: Record<Priority, string> = {
  critical: 'bg-red-50 dark:bg-red-950/30 text-red-700 dark:text-red-400',
  high: 'bg-amber-50 dark:bg-amber-950/30 text-amber-700 dark:text-amber-400',
  normal: 'bg-muted text-muted-foreground',
};

const initialItems: CheckItem[] = [
  { id: '1', category: 'Technical', task: 'SSL certificate installed', priority: 'critical', done: true },
  { id: '2', category: 'Technical', task: 'Payment gateway testing (bKash, Nagad, SSLCommerz)', priority: 'critical', done: true },
  { id: '3', category: 'Technical', task: 'Database migration scripts verified', priority: 'high', done: true },
  { id: '4', category: 'Technical', task: 'CDN and caching configured', priority: 'high', done: true },
  { id: '5', category: 'Technical', task: 'Load testing passed (>1000 concurrent)', priority: 'critical', done: false },
  { id: '6', category: 'Technical', task: 'Error monitoring (Sentry) setup', priority: 'normal', done: true },
  { id: '7', category: 'Technical', task: 'Data backup & recovery tested', priority: 'critical', done: false },
  { id: '8', category: 'Content', task: 'Product descriptions reviewed', priority: 'high', done: true },
  { id: '9', category: 'Content', task: 'FAQ page complete', priority: 'normal', done: false },
  { id: '10', category: 'Content', task: 'Terms & Conditions published', priority: 'critical', done: true },
  { id: '11', category: 'Content', task: 'About page with team info', priority: 'normal', done: true },
  { id: '12', category: 'Marketing', task: 'Launch social media campaigns', priority: 'high', done: true },
  { id: '13', category: 'Marketing', task: 'Press release drafted', priority: 'normal', done: false },
  { id: '14', category: 'Marketing', task: 'Influencer partnerships confirmed', priority: 'high', done: true },
  { id: '15', category: 'Legal', task: 'Privacy policy published', priority: 'critical', done: true },
  { id: '16', category: 'Legal', task: 'GST/VAT registration verified', priority: 'high', done: true },
  { id: '17', category: 'Legal', task: 'Vendor agreements signed', priority: 'critical', done: false },
];

export function Checklist() {
  const [items, setItems] = useState<CheckItem[]>(initialItems);
  const [filter, setFilter] = useState<Category | 'all'>('all');

  const toggle = (id: string) => setItems((prev) => prev.map((i) => i.id === id ? { ...i, done: !i.done } : i));
  const filtered = filter === 'all' ? items : items.filter((i) => i.category === filter);
  const total = items.length;
  const done = items.filter((i) => i.done).length;
  const critical = items.filter((i) => i.priority === 'critical' && !i.done);

  const grouped = (['Technical', 'Content', 'Marketing', 'Legal'] as Category[]).map((cat) => {
    const catItems = filtered.filter((i) => i.category === cat);
    const catDone = catItems.filter((i) => i.done).length;
    return { category: cat, items: catItems, done: catDone, total: catItems.length };
  }).filter((g) => g.total > 0);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <span className="text-sm text-muted-foreground">Overall:</span>
          <Progress value={(done / total) * 100} className="w-32 h-2" />
          <span className="text-sm font-medium">{done}/{total} ({Math.round((done/total)*100)}%)</span>
        </div>
        <div className="flex gap-1 flex-wrap">
          {(['all', 'Technical', 'Content', 'Marketing', 'Legal'] as const).map((f) => (
            <Badge key={f} variant={filter === f ? 'default' : 'secondary'} className="cursor-pointer" onClick={() => setFilter(f)}>
              {f === 'all' ? 'All' : f}
            </Badge>
          ))}
        </div>
      </div>

      {critical.length > 0 && (
        <Card className="border-red-200 dark:border-red-900">
          <CardContent className="p-4 flex items-center gap-2">
            <AlertOctagon className="size-5 text-red-500" />
            <span className="text-sm font-medium text-red-600">{critical.length} critical item(s) still incomplete!</span>
          </CardContent>
        </Card>
      )}

      {grouped.map((g) => {
        const Icon = catIcon[g.category];
        return (
          <Card key={g.category}>
            <CardHeader className="pb-2">
              <CardTitle className="text-base flex items-center gap-2">
                <Icon className={`size-4 ${catColor[g.category]}`} /> {g.category}
                <span className="text-xs text-muted-foreground ml-auto">{g.done}/{g.total}</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {g.items.map((item) => (
                <div key={item.id} className="flex items-center gap-3 text-sm cursor-pointer" onClick={() => toggle(item.id)}>
                  <div className={`size-5 rounded border-2 flex items-center justify-center shrink-0 ${item.done ? 'bg-emerald-500 border-emerald-500' : 'border-muted-foreground/30'}`}>
                    {item.done && <Check className="size-3 text-white" />}
                  </div>
                  <span className={item.done ? 'line-through text-muted-foreground' : 'font-medium'}>{item.task}</span>
                  <Badge variant="secondary" className={`ml-auto text-xs ${priBadge[item.priority]}`}>{item.priority}</Badge>
                </div>
              ))}
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}

export default Checklist;
