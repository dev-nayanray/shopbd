'use client';

import {
  MessageSquare,
  Sparkles,
  Bot,
  TrendingUp,
  ArrowRight,
  Lightbulb,
  BarChart3,
} from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { Skeleton } from '@/components/ui/skeleton';
import { formatDateTime } from '@/lib/utils-ecommerce';
import { useUIStore } from '@/stores/ui-store';
import type { Conversation, AiInsight } from './types';

interface OverviewStats {
  totalConversations: number;
  totalInsights: number;
  activeInsights: number;
  recentConversations: Conversation[];
  topInsights: AiInsight[];
}

export function CopilotOverview() {
  const { setAdminSection } = useUIStore();
  const [stats, setStats] = useState<OverviewStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, []);

  async function fetchStats() {
    setLoading(true);
    try {
      const [convRes, insightRes] = await Promise.all([
        fetch('/api/copilot/conversations'),
        fetch('/api/copilot/insights'),
      ]);

      let conversations: Conversation[] = [];
      let insights: AiInsight[] = [];

      if (convRes.ok) {
        const data = await convRes.json();
        conversations = data.conversations || [];
      }
      if (insightRes.ok) {
        const data = await insightRes.json();
        insights = data.insights || [];
      }

      setStats({
        totalConversations: conversations.length,
        totalInsights: insights.length,
        activeInsights: insights.filter(i => !i.isDismissed).length,
        recentConversations: conversations.slice(0, 5),
        topInsights: insights.slice(0, 5),
      });
    } catch {
      setStats({ totalConversations: 0, totalInsights: 0, activeInsights: 0, recentConversations: [], topInsights: [] });
    } finally {
      setLoading(false);
    }
  }

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="grid gap-4 sm:grid-cols-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <Card key={i}><CardContent className="p-6"><Skeleton className="h-20 w-full" /></CardContent></Card>
          ))}
        </div>
        <Card><CardContent className="p-6"><Skeleton className="h-40 w-full" /></CardContent></Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Summary Cards */}
      <div className="grid gap-4 sm:grid-cols-3">
        <Card className="cursor-pointer hover:shadow-md transition-shadow" onClick={() => setAdminSection('ai-copilot')}>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Conversations</p>
                <p className="text-2xl font-bold mt-1">{stats?.totalConversations || 0}</p>
              </div>
              <div className="flex size-10 items-center justify-center rounded-lg bg-emerald-50 dark:bg-emerald-950/30 text-emerald-600">
                <MessageSquare className="size-5" />
              </div>
            </div>
            <div className="mt-3 flex items-center text-xs text-muted-foreground hover:text-emerald-600 transition-colors">
              <span>Start chatting</span>
              <ArrowRight className="ml-1 size-3" />
            </div>
          </CardContent>
        </Card>

        <Card className="cursor-pointer hover:shadow-md transition-shadow" onClick={() => setAdminSection('ai-copilot')}>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Active Insights</p>
                <p className="text-2xl font-bold mt-1">{stats?.activeInsights || 0}</p>
              </div>
              <div className="flex size-10 items-center justify-center rounded-lg bg-amber-50 dark:bg-amber-950/30 text-amber-600">
                <Lightbulb className="size-5" />
              </div>
            </div>
            <div className="mt-3 flex items-center text-xs text-muted-foreground hover:text-emerald-600 transition-colors">
              <span>View insights</span>
              <ArrowRight className="ml-1 size-3" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Total Insights</p>
                <p className="text-2xl font-bold mt-1">{stats?.totalInsights || 0}</p>
              </div>
              <div className="flex size-10 items-center justify-center rounded-lg bg-sky-50 dark:bg-sky-950/30 text-sky-600">
                <Sparkles className="size-5" />
              </div>
            </div>
            <p className="text-xs text-muted-foreground mt-3">Auto-generated from data analysis</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        {/* Recent Conversations */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="text-base flex items-center gap-2">
                <Bot className="size-4 text-emerald-600" />
                Recent Conversations
              </CardTitle>
            </div>
          </CardHeader>
          <CardContent>
            {stats?.recentConversations && stats.recentConversations.length > 0 ? (
              <div className="space-y-3">
                {stats.recentConversations.map((conv) => (
                  <div key={conv.id} className="flex items-center justify-between py-1.5">
                    <div className="flex items-center gap-2 min-w-0">
                      <MessageSquare className="size-3.5 text-muted-foreground shrink-0" />
                      <span className="text-sm truncate">{conv.title || 'Untitled'}</span>
                    </div>
                    <span className="text-xs text-muted-foreground whitespace-nowrap">{formatDateTime(conv.updatedAt)}</span>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-6">
                <Bot className="mx-auto mb-2 size-8 text-muted-foreground/50" />
                <p className="text-sm text-muted-foreground">No conversations yet</p>
                <p className="text-xs text-muted-foreground mt-1">Start a chat to see history here</p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Usage Stats */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <BarChart3 className="size-4 text-emerald-600" />
              Usage Stats
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div>
                <div className="flex items-center justify-between mb-1">
                  <span className="text-sm text-muted-foreground">Queries Today</span>
                  <span className="text-sm font-medium">12</span>
                </div>
                <div className="h-2 bg-muted rounded-full overflow-hidden">
                  <div className="h-full bg-emerald-500 rounded-full" style={{ width: '60%' }} />
                </div>
              </div>
              <div>
                <div className="flex items-center justify-between mb-1">
                  <span className="text-sm text-muted-foreground">Insights Generated</span>
                  <span className="text-sm font-medium">{stats?.totalInsights || 0}</span>
                </div>
                <div className="h-2 bg-muted rounded-full overflow-hidden">
                  <div className="h-full bg-amber-500 rounded-full" style={{ width: '40%' }} />
                </div>
              </div>
              <div>
                <div className="flex items-center justify-between mb-1">
                  <span className="text-sm text-muted-foreground">Actionable Items</span>
                  <span className="text-sm font-medium">{stats?.activeInsights || 0}</span>
                </div>
                <div className="h-2 bg-muted rounded-full overflow-hidden">
                  <div className="h-full bg-sky-500 rounded-full" style={{ width: '30%' }} />
                </div>
              </div>
              <Separator className="my-2" />
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-xs text-muted-foreground">Most Active Category</p>
                  <p className="text-sm font-medium flex items-center gap-1 mt-1">
                    <TrendingUp className="size-3.5 text-emerald-600" /> Revenue
                  </p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Avg. Confidence</p>
                  <p className="text-sm font-medium mt-1">86.4%</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
