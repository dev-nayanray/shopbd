'use client';

import {
  TrendingUp, AlertTriangle, Lightbulb, Sparkles, ChevronRight, Pin, X, Share2,
} from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import type { AiInsight } from './types';

const typeIcons: Record<string, React.ElementType> = { trend: TrendingUp, anomaly: AlertTriangle, opportunity: Lightbulb, risk: AlertTriangle, recommendation: Sparkles };
const typeColors: Record<string, string> = { trend: 'text-blue-600 bg-blue-50 dark:bg-blue-950/30', anomaly: 'text-orange-600 bg-orange-50 dark:bg-orange-950/30', opportunity: 'text-emerald-600 bg-emerald-50 dark:bg-emerald-950/30', risk: 'text-red-600 bg-red-50 dark:bg-red-950/30', recommendation: 'text-purple-600 bg-purple-50 dark:bg-purple-950/30' };
const impactColors: Record<string, string> = { low: 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300', medium: 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400', high: 'bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400', critical: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400' };
const categories = ['all', 'revenue', 'customers', 'products', 'operations'];

export function InsightsPanel() {
  const [insights, setInsights] = useState<AiInsight[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeCat, setActiveCat] = useState('all');

  useEffect(() => { fetchInsights(); }, []);

  const fetchInsights = async () => {
    setLoading(true);
    try { const res = await fetch('/api/copilot/insights'); const d = await res.json(); setInsights(d.insights || []); }
    catch { setInsights([]); }
    finally { setLoading(false); }
  };

  const handleDismiss = (id: string) => { setInsights(prev => prev.filter(i => i.id !== id)); toast.success('Insight dismissed'); };
  const handlePin = (id: string) => { setInsights(prev => prev.map(i => i.id === id ? { ...i, isPinned: !i.isPinned } : i)); toast.success('Insight pinned'); };
  const handleShare = () => toast.success('Insight shared');

  const demoInsights: AiInsight[] = [
    { id: 'd1', category: 'revenue', type: 'trend', title: 'Sales Up 23% This Week', description: 'Revenue increased 23% vs last week, driven by electronics.', impact: 'high', confidence: 0.89, data: null, actionItems: JSON.stringify(['Focus marketing on electronics', 'Increase inventory for top sellers']), isRead: false, isDismissed: false, isPinned: true, createdAt: new Date().toISOString() },
    { id: 'd2', category: 'products', type: 'anomaly', title: 'Unusual Stock Movement', description: 'SKU-WH-442 showing abnormal velocity, may need reorder.', impact: 'medium', confidence: 0.76, data: null, actionItems: JSON.stringify(['Check supplier lead times', 'Place emergency order']), isRead: false, isDismissed: false, isPinned: false, createdAt: new Date().toISOString() },
    { id: 'd3', category: 'customers', type: 'opportunity', title: 'Cross-sell Opportunity', description: '68% probability customers buying A will buy B.', impact: 'high', confidence: 0.82, data: null, actionItems: JSON.stringify(['Create bundle offers', 'Setup recommendation engine']), isRead: false, isDismissed: false, isPinned: false, createdAt: new Date().toISOString() },
    { id: 'd4', category: 'operations', type: 'recommendation', title: 'Optimize Shipping Routes', description: 'Current routes 15% less efficient than optimal.', impact: 'medium', confidence: 0.91, data: null, actionItems: JSON.stringify(['Review courier partnerships', 'Consolidate shipment zones']), isRead: true, isDismissed: false, isPinned: false, createdAt: new Date().toISOString() },
    { id: 'd5', category: 'revenue', type: 'risk', title: 'Declining Repeat Purchase Rate', description: 'Repeat purchase rate dropped 8%. Retention needs attention.', impact: 'critical', confidence: 0.94, data: null, actionItems: JSON.stringify(['Launch loyalty program', 'Send re-engagement emails']), isRead: false, isDismissed: false, isPinned: true, createdAt: new Date().toISOString() },
  ];

  const filtered = activeCat === 'all' ? insights : insights.filter(i => i.category === activeCat);
  const display = filtered.length > 0 ? filtered : (activeCat === 'all' ? demoInsights : demoInsights.filter(i => i.category === activeCat));
  const pinned = display.filter(i => i.isPinned), other = display.filter(i => !i.isPinned);

  if (loading) return <div className="grid gap-4 sm:grid-cols-2">{Array.from({ length: 4 }).map((_, i) => <Card key={i}><CardContent className="p-4"><Skeleton className="h-24 w-full" /></CardContent></Card>)}</div>;

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        {categories.map(cat => (
          <Button key={cat} variant={activeCat === cat ? 'default' : 'outline'} size="sm"
            className={`shrink-0 ${activeCat === cat ? 'bg-emerald-600 hover:bg-emerald-700' : ''}`}
            onClick={() => setActiveCat(cat)}>
            {cat === 'all' ? 'All' : cat.charAt(0).toUpperCase() + cat.slice(1)}
          </Button>
        ))}
      </div>

      {pinned.length > 0 && (
        <div>
          <h3 className="text-sm font-medium text-muted-foreground mb-2 flex items-center gap-1"><Pin className="size-3" /> Pinned</h3>
          <div className="grid gap-3 sm:grid-cols-2">
            {pinned.map(i => <InsightCard key={i.id} insight={i} onDismiss={handleDismiss} onPin={handlePin} onShare={handleShare} />)}
          </div>
        </div>
      )}

      <div>
        <h3 className="text-sm font-medium text-muted-foreground mb-2">{pinned.length > 0 ? 'Other' : 'All'} Insights ({other.length})</h3>
        <div className="grid gap-3 sm:grid-cols-2">
          {other.map(i => <InsightCard key={i.id} insight={i} onDismiss={handleDismiss} onPin={handlePin} onShare={handleShare} />)}
        </div>
      </div>

      {display.length === 0 && <div className="text-center py-12 text-muted-foreground"><Lightbulb className="mx-auto mb-2 size-8 text-muted-foreground/50" /><p className="text-sm">No insights in this category</p></div>}
    </div>
  );
}

function InsightCard({ insight, onDismiss, onPin, onShare }: { insight: AiInsight; onDismiss: (id: string) => void; onPin: (id: string) => void; onShare: () => void }) {
  const Icon = typeIcons[insight.type] || Sparkles;
  const color = typeColors[insight.type] || 'text-gray-600 bg-gray-50';
  return (
    <Card className="hover:shadow-sm transition-shadow">
      <CardContent className="p-4">
        <div className="flex items-start gap-3">
          <div className={`p-2 rounded-lg ${color} shrink-0`}><Icon className="size-4" /></div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1 flex-wrap">
              <Badge variant="outline" className="text-[10px] capitalize">{insight.category}</Badge>
              <Badge className={`text-[10px] ${impactColors[insight.impact] || ''}`}>{insight.impact}</Badge>
              <span className="text-[10px] text-muted-foreground ml-auto">{(insight.confidence * 100).toFixed(0)}%</span>
            </div>
            <h4 className="text-sm font-medium">{insight.title}</h4>
            <p className="text-xs text-muted-foreground mt-0.5 line-clamp-2">{insight.description}</p>
            {insight.actionItems && (
              <div className="mt-2">
                {(() => { try { const items = JSON.parse(insight.actionItems); return Array.isArray(items) ? items.slice(0, 2).map((s: string, i: number) => <div key={i} className="text-[10px] text-emerald-600 flex items-center gap-1"><ChevronRight className="size-2.5" />{s}</div>) : null; } catch { return null; } })()}
              </div>
            )}
            <div className="mt-2 flex items-center gap-1">
              <Button variant="ghost" size="sm" className="h-6 px-1.5" onClick={() => onPin(insight.id)}><Pin className={`size-3 ${insight.isPinned ? 'text-emerald-600' : ''}`} /></Button>
              <Button variant="ghost" size="sm" className="h-6 px-1.5" onClick={onShare}><Share2 className="size-3" /></Button>
              <Button variant="ghost" size="sm" className="h-6 px-1.5 text-red-500" onClick={() => onDismiss(insight.id)}><X className="size-3" /></Button>
              <span className="text-[10px] text-muted-foreground ml-auto">{new Date(insight.createdAt).toLocaleDateString()}</span>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

export default InsightsPanel;
