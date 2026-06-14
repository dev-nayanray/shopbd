'use client';

import {
  Ticket,
  MessageCircle,
  ArrowRight,
  Clock,
  CheckCircle2,
} from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { useUIStore, type AdminSection } from '@/stores/ui-store';

interface SupportStats {
  openTickets: number;
  avgResponseTime: string;
  satisfactionScore: number;
  activeChats: number;
  ticketsByStatus: { status: string; count: number }[];
  recentTickets: { id: string; subject: string; priority: string; time: string }[];
}

export function SupportOverview() {
  const { setAdminSection } = useUIStore();
  const [stats, setStats] = useState<SupportStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, []);

  async function fetchStats() {
    setLoading(true);
    try {
      const res = await fetch('/api/support/tickets?limit=5');
      if (res.ok) {
        const json = await res.json();
        const tickets = json.data || [];
        const byStatus: Record<string, number> = {};
        tickets.forEach((t: { status: string }) => {
          byStatus[t.status] = (byStatus[t.status] || 0) + 1;
        });
        setStats({
          openTickets: tickets.filter((t: { status: string }) => t.status === 'open' || t.status === 'in_progress').length,
          avgResponseTime: '2.5 hrs',
          satisfactionScore: 87,
          activeChats: 3,
          ticketsByStatus: Object.entries(byStatus).map(([status, count]) => ({ status, count })),
          recentTickets: tickets.slice(0, 5).map((t: { id: string; subject: string; priority: string; createdAt: string }) => ({
            id: t.id,
            subject: t.subject,
            priority: t.priority,
            time: t.createdAt,
          })),
        });
      }
    } catch {
      setStats({
        openTickets: 0, avgResponseTime: '—', satisfactionScore: 0, activeChats: 0,
        ticketsByStatus: [], recentTickets: [],
      });
    } finally {
      setLoading(false);
    }
  }

  const summaryCards: { label: string; value: string | number; icon: React.ElementType; section: AdminSection; color: string }[] = [
    { label: 'Open Tickets', value: stats?.openTickets || 0, icon: Ticket, section: 'support-tickets', color: 'bg-emerald-50 dark:bg-emerald-950/30 text-emerald-600' },
    { label: 'Avg Response', value: stats?.avgResponseTime || '—', icon: Clock, section: 'support-tickets', color: 'bg-amber-50 dark:bg-amber-950/30 text-amber-600' },
    { label: 'Satisfaction', value: stats ? `${stats.satisfactionScore}%` : '—', icon: CheckCircle2, section: 'support-faq', color: 'bg-teal-50 dark:bg-teal-950/30 text-teal-600' },
    { label: 'Active Chats', value: stats?.activeChats || 0, icon: MessageCircle, section: 'support-chat', color: 'bg-rose-50 dark:bg-rose-950/30 text-rose-600' },
  ];

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <Card key={i}><CardContent className="p-6"><Skeleton className="h-20 w-full" /></CardContent></Card>
          ))}
        </div>
        <Card><CardContent className="p-6"><Skeleton className="h-40 w-full" /></CardContent></Card>
      </div>
    );
  }

  const statusColors: Record<string, string> = {
    open: 'bg-blue-500',
    in_progress: 'bg-amber-500',
    resolved: 'bg-emerald-500',
    closed: 'bg-gray-400',
  };

  return (
    <div className="space-y-6">
      {/* Summary Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {summaryCards.map((card) => (
          <Card
            key={card.label}
            className="cursor-pointer hover:shadow-md transition-shadow"
            onClick={() => setAdminSection(card.section)}
          >
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">{card.label}</p>
                  <p className="text-2xl font-bold mt-1">{card.value}</p>
                </div>
                <div className={`flex size-10 items-center justify-center rounded-lg ${card.color}`}>
                  <card.icon className="size-5" />
                </div>
              </div>
              <div className="mt-3 flex items-center text-xs text-muted-foreground hover:text-emerald-600 transition-colors">
                <span>View details</span>
                <ArrowRight className="ml-1 size-3" />
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        {/* Ticket Distribution */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <Ticket className="size-4 text-emerald-600" />
              Ticket Distribution
            </CardTitle>
          </CardHeader>
          <CardContent>
            {stats?.ticketsByStatus && stats.ticketsByStatus.length > 0 ? (
              <div className="space-y-3">
                {stats.ticketsByStatus.map((item) => (
                  <div key={item.status} className="flex items-center gap-3">
                    <div className={`size-3 rounded-full ${statusColors[item.status] || 'bg-gray-400'}`} />
                    <span className="text-sm capitalize flex-1">{item.status.replace(/_/g, ' ')}</span>
                    <span className="text-sm font-medium">{item.count}</span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-muted-foreground text-center py-4">No ticket data</p>
            )}
          </CardContent>
        </Card>

        {/* Recent Tickets */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="text-base flex items-center gap-2">
                <Clock className="size-4 text-emerald-600" />
                Recent Tickets
              </CardTitle>
              <button
                className="text-xs text-emerald-600 hover:text-emerald-700 flex items-center gap-1"
                onClick={() => setAdminSection('support-tickets')}
              >
                View All <ArrowRight className="size-3" />
              </button>
            </div>
          </CardHeader>
          <CardContent>
            {stats?.recentTickets && stats.recentTickets.length > 0 ? (
              <div className="space-y-3">
                {stats.recentTickets.map((ticket) => (
                  <div key={ticket.id} className="flex items-center justify-between py-1.5">
                    <div className="flex items-center gap-2 min-w-0">
                      <div className="size-2 rounded-full bg-emerald-500" />
                      <span className="text-sm truncate">{ticket.subject}</span>
                    </div>
                    <Badge
                      variant="secondary"
                      className={`text-xs capitalize ml-2 shrink-0 ${
                        ticket.priority === 'high' ? 'bg-red-100 text-red-800 dark:bg-red-950/30 dark:text-red-400' :
                        ticket.priority === 'medium' ? 'bg-amber-100 text-amber-800 dark:bg-amber-950/30 dark:text-amber-400' :
                        'bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-400'
                      }`}
                    >
                      {ticket.priority}
                    </Badge>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-muted-foreground text-center py-4">No recent tickets</p>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
