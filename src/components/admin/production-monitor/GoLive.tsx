'use client';

import { Rocket, CheckCircle2, XCircle, Shield, Activity, Globe, Database, Server } from 'lucide-react';
import React, { useState } from 'react';
import { toast } from 'sonner';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';

interface ChecklistItem {
  id: string; category: string; label: string; description: string; checked: boolean; critical: boolean;
}

const CHECKLIST: ChecklistItem[] = [
  { id: '1', category: 'Infrastructure', label: 'SSL Certificate Active', description: 'HTTPS enabled with valid certificate', checked: true, critical: true },
  { id: '2', category: 'Infrastructure', label: 'Database Migrations Run', description: 'All pending migrations applied', checked: true, critical: true },
  { id: '3', category: 'Infrastructure', label: 'CDN Configured', description: 'Static assets served via CDN', checked: false, critical: false },
  { id: '4', category: 'Security', label: 'Admin Panel Secured', description: '2FA enabled for all admin users', checked: true, critical: true },
  { id: '5', category: 'Security', label: 'Rate Limiting Active', description: 'API rate limits configured', checked: true, critical: true },
  { id: '6', category: 'Security', label: 'CORS Policy Set', description: 'Cross-origin rules configured', checked: false, critical: false },
  { id: '7', category: 'Performance', label: 'Page Load < 3s', description: 'Homepage loads under 3 seconds', checked: true, critical: false },
  { id: '8', category: 'Performance', label: 'Error Rate < 1%', description: 'Error rate below threshold', checked: false, critical: true },
  { id: '9', category: 'Content', label: 'Store Logo Uploaded', description: 'Brand logo configured', checked: true, critical: false },
  { id: '10', category: 'Content', label: 'Terms & Privacy Pages', description: 'Legal pages published', checked: false, critical: true },
];

export function GoLive() {
  const [items, setItems] = useState(CHECKLIST);
  const [deploying, setDeploying] = useState(false);

  const checkedCount = items.filter(i => i.checked).length;
  const readinessScore = Math.round((checkedCount / items.length) * 100);
  const criticalFailed = items.filter(i => i.critical && !i.checked).length;

  function toggleItem(id: string) {
    setItems(prev => prev.map(i => i.id === id ? { ...i, checked: !i.checked } : i));
  }

  async function goLive() {
    if (criticalFailed > 0) { toast.error(`${criticalFailed} critical items not resolved`); return; }
    setDeploying(true);
    try {
      await fetch('/api/phase6/golive', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action: 'deploy' }) });
      toast.success('🚀 Store is now LIVE!');
    } catch { toast.error('Deployment failed'); }
    setDeploying(false);
  }

  const categories = [...new Set(items.map(i => i.category))];
  const CAT_ICONS: Record<string, React.ElementType> = { Infrastructure: Server, Security: Shield, Performance: Activity, Content: Globe };

  return (
    <div className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-3">
        <Card className={readinessScore >= 80 ? 'ring-2 ring-emerald-500' : ''}>
          <CardContent className="flex items-center gap-3 p-4">
            <div className="relative size-16">
              <svg className="size-16 -rotate-90" viewBox="0 0 36 36"><circle cx="18" cy="18" r="15.5" fill="none" stroke="currentColor" className="text-muted/30" strokeWidth="3" /><circle cx="18" cy="18" r="15.5" fill="none" stroke={readinessScore >= 80 ? '#10b981' : '#f59e0b'} strokeWidth="3" strokeDasharray={`${readinessScore} 100`} strokeLinecap="round" /></svg>
              <span className="absolute inset-0 flex items-center justify-center text-sm font-bold">{readinessScore}%</span>
            </div>
            <div><p className="text-sm text-muted-foreground">Readiness Score</p><p className="text-lg font-bold">{readinessScore >= 80 ? 'Ready' : 'Not Ready'}</p></div>
          </CardContent>
        </Card>
        <Card><CardContent className="flex items-center gap-3 p-4"><CheckCircle2 className="size-8 text-emerald-500" /><div><p className="text-sm text-muted-foreground">Completed</p><p className="text-2xl font-bold">{checkedCount}/{items.length}</p></div></CardContent></Card>
        <Card><CardContent className="flex items-center gap-3 p-4"><XCircle className="size-8 text-red-500" /><div><p className="text-sm text-muted-foreground">Critical Pending</p><p className="text-2xl font-bold">{criticalFailed}</p></div></CardContent></Card>
      </div>

      {categories.map(cat => {
        const catItems = items.filter(i => i.category === cat);
        const CatIcon = CAT_ICONS[cat] || Database;
        return (
          <Card key={cat}>
            <CardHeader className="pb-2"><CardTitle className="text-base flex items-center gap-2"><CatIcon className="size-4 text-emerald-500" />{cat} <Badge variant="outline">{catItems.filter(i => i.checked).length}/{catItems.length}</Badge></CardTitle></CardHeader>
            <CardContent>
              <div className="space-y-2">
                {catItems.map(item => (
                  <label key={item.id} className="flex items-start gap-3 p-2 rounded-lg hover:bg-muted/50 cursor-pointer">
                    <input type="checkbox" className="mt-0.5 accent-emerald-600" checked={item.checked} onChange={() => toggleItem(item.id)} />
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-medium">{item.label}</span>
                        {item.critical && <Badge className="bg-red-100 text-red-700 text-[10px]">Critical</Badge>}
                      </div>
                      <p className="text-xs text-muted-foreground">{item.description}</p>
                    </div>
                  </label>
                ))}
              </div>
            </CardContent>
          </Card>
        );
      })}

      <Card>
        <CardContent className="p-6 text-center">
          <Rocket className="size-12 text-emerald-500 mx-auto mb-3" />
          <h3 className="text-lg font-bold mb-1">Go Live</h3>
          <p className="text-sm text-muted-foreground mb-4">{readinessScore >= 80 ? 'All critical checks passed. Ready to deploy!' : `Resolve ${criticalFailed} critical item${criticalFailed > 1 ? 's' : ''} before going live.`}</p>
          <Button size="lg" className="bg-emerald-600 hover:bg-emerald-700" disabled={deploying || criticalFailed > 0} onClick={goLive}>{deploying ? 'Deploying...' : 'Deploy to Production'}</Button>
        </CardContent>
      </Card>
    </div>
  );
}

export default GoLive;
