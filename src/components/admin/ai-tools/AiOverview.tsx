'use client';

import {
  FileText,
  Search,
  Tags,
  MessageSquare,
  TrendingUp,
  ArrowRight,
  Cpu,
  Clock,
  Zap,
} from 'lucide-react';
import React, { useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useUIStore, type AdminSection } from '@/stores/ui-store';

interface UsageStats {
  totalCalls: number;
  totalTokens: number;
  todayCalls: number;
}

const DEFAULT_STATS: UsageStats = { totalCalls: 0, totalTokens: 0, todayCalls: 0 };

const RECENT_GENS = [
  { type: 'Description', input: 'Wireless Bluetooth Headphones', time: '2 hours ago' },
  { type: 'SEO Meta', input: 'Smart Watch Pro', time: '3 hours ago' },
  { type: 'Tags', input: 'Organic Face Cream', time: '5 hours ago' },
  { type: 'Description', input: 'Running Shoes Elite', time: '1 day ago' },
  { type: 'Forecast', input: 'Product #1234', time: '2 days ago' },
];

export function AiOverview() {
  const { setAdminSection } = useUIStore();
  const stats = DEFAULT_STATS;

  useEffect(() => {
    // Stats could be fetched here from API
  }, []);

  const quickCards: { label: string; description: string; icon: React.ElementType; section: AdminSection; color: string }[] = [
    { label: 'Description Generator', description: 'AI-powered product descriptions', icon: FileText, section: 'ai-description', color: 'bg-emerald-50 dark:bg-emerald-950/30 text-emerald-600' },
    { label: 'SEO Generator', description: 'Optimized meta tags', icon: Search, section: 'ai-seo', color: 'bg-amber-50 dark:bg-amber-950/30 text-amber-600' },
    { label: 'Auto Tags', description: 'Smart tag generation', icon: Tags, section: 'ai-tags', color: 'bg-teal-50 dark:bg-teal-950/30 text-teal-600' },
    { label: 'Review Analysis', description: 'Sentiment & insights', icon: MessageSquare, section: 'ai-analysis', color: 'bg-rose-50 dark:bg-rose-950/30 text-rose-600' },
    { label: 'Sales Forecast', description: 'Revenue predictions', icon: TrendingUp, section: 'ai-forecast', color: 'bg-violet-50 dark:bg-violet-950/30 text-violet-600' },
  ];

  return (
    <div className="space-y-6">
      {/* Usage Stats */}
      <div className="grid gap-4 sm:grid-cols-3">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">API Calls</p>
                <p className="text-2xl font-bold">{stats.totalCalls}</p>
              </div>
              <div className="flex size-10 items-center justify-center rounded-lg bg-emerald-50 dark:bg-emerald-950/30">
                <Cpu className="size-5 text-emerald-600" />
              </div>
            </div>
            <p className="text-xs text-muted-foreground mt-2">{stats.todayCalls} today</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Tokens Used</p>
                <p className="text-2xl font-bold">{stats.totalTokens.toLocaleString()}</p>
              </div>
              <div className="flex size-10 items-center justify-center rounded-lg bg-amber-50 dark:bg-amber-950/30">
                <Zap className="size-5 text-amber-600" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Avg Response</p>
                <p className="text-2xl font-bold">1.2s</p>
              </div>
              <div className="flex size-10 items-center justify-center rounded-lg bg-teal-50 dark:bg-teal-950/30">
                <Clock className="size-5 text-teal-600" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Quick Access Cards */}
      <div>
        <h3 className="text-sm font-medium text-muted-foreground mb-3">Quick Access</h3>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {quickCards.map((card) => (
            <Card
              key={card.label}
              className="cursor-pointer hover:shadow-md transition-shadow"
              onClick={() => setAdminSection(card.section)}
            >
              <CardContent className="p-4">
                <div className="flex items-start gap-3">
                  <div className={`flex size-9 items-center justify-center rounded-lg ${card.color}`}>
                    <card.icon className="size-4" />
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-medium">{card.label}</p>
                    <p className="text-xs text-muted-foreground">{card.description}</p>
                  </div>
                  <ArrowRight className="size-4 text-muted-foreground mt-0.5" />
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>

      {/* Recent Generations */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <Clock className="size-4 text-emerald-600" />
            Recent Generations
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {RECENT_GENS.map((gen, i) => (
              <div key={i} className="flex items-center justify-between py-1.5">
                <div className="flex items-center gap-2">
                  <div className="size-2 rounded-full bg-emerald-500" />
                  <span className="text-sm">
                    <span className="font-medium">{gen.type}</span>{' '}
                    <span className="text-muted-foreground">{gen.input}</span>
                  </span>
                </div>
                <span className="text-xs text-muted-foreground whitespace-nowrap">{gen.time}</span>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
