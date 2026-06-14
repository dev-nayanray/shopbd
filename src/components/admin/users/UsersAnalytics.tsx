'use client';

import {
  Activity,
  Shield,
  TrendingDown,
  TrendingUp,
  UserCheck,
  UserPlus,
  Users,
} from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';

interface AnalyticsStats {
  totalUsers: number;
  activeUsers: number;
  suspendedUsers: number;
  bannedUsers: number;
  inactiveUsers: number;
  newRegistrations: number;
  newThisMonth: number;
  growthPercent: number;
  verifiedEmails: number;
  twoFactorEnabled: number;
  recentlyActive: number;
  verificationRate: number;
  twoFactorRate: number;
  activityRate: number;
}

interface RoleDistribution {
  role: string;
  label: string;
  count: number;
  color: string;
}

interface StatusDistribution {
  status: string;
  count: number;
}

interface GrowthPoint {
  month: string;
  total: number;
  new: number;
}

interface AnalyticsData {
  stats: AnalyticsStats;
  userGrowth: GrowthPoint[];
  roleDistribution: RoleDistribution[];
  statusDistribution: StatusDistribution[];
}

const STATUS_COLORS: Record<string, string> = {
  active: 'bg-green-500',
  inactive: 'bg-gray-400',
  suspended: 'bg-yellow-500',
  banned: 'bg-red-500',
};

const STATUS_LABELS: Record<string, string> = {
  active: 'Active',
  inactive: 'Inactive',
  suspended: 'Suspended',
  banned: 'Banned',
};

export function UsersAnalytics() {
  const [data, setData] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAnalytics();
  }, []);

  const fetchAnalytics = async () => {
    try {
      setLoading(true);
      const res = await fetch('/api/admin/users/analytics');
      if (res.ok) {
        const json = await res.json();
        setData({
          stats: json.stats,
          userGrowth: json.userGrowth || [],
          roleDistribution: json.roleDistribution || [],
          statusDistribution: json.statusDistribution || [],
        });
      }
    } catch (error) {
      console.error('Failed to fetch analytics:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="grid gap-4 grid-cols-1 sm:grid-cols-3">
          {[...Array(3)].map((_, i) => (
            <Card key={i}>
              <CardContent className="p-6">
                <Skeleton className="h-20 w-full" />
              </CardContent>
            </Card>
          ))}
        </div>
        <div className="grid gap-6 lg:grid-cols-2">
          {[...Array(4)].map((_, i) => (
            <Card key={i}>
              <CardContent className="p-6">
                <Skeleton className="h-48 w-full" />
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="text-center py-12">
        <Activity className="size-8 mx-auto mb-2 text-muted-foreground" />
        <p className="text-muted-foreground">Failed to load analytics data</p>
      </div>
    );
  }

  const maxRoleCount = Math.max(...data.roleDistribution.map(r => r.count), 1);
  const maxGrowthNew = Math.max(...data.userGrowth.map(g => g.new), 1);
  const totalStatusCount = data.statusDistribution.reduce((sum, s) => sum + s.count, 0) || 1;

  const topCards = [
    {
      title: 'Total Users',
      value: data.stats.totalUsers,
      icon: Users,
      color: 'text-emerald-600',
      bg: 'bg-emerald-50 dark:bg-emerald-950/30',
    },
    {
      title: 'Active Users',
      value: data.stats.activeUsers,
      icon: UserCheck,
      color: 'text-green-600',
      bg: 'bg-green-50 dark:bg-green-950/30',
      sub: `${data.stats.activityRate}% activity rate (30d)`,
    },
    {
      title: 'New Registrations (30d)',
      value: data.stats.newRegistrations,
      icon: UserPlus,
      color: 'text-blue-600',
      bg: 'bg-blue-50 dark:bg-blue-950/30',
      sub: `${data.stats.growthPercent >= 0 ? '+' : ''}${data.stats.growthPercent}% growth`,
    },
  ];

  return (
    <div className="space-y-6">
      {/* Top Cards */}
      <div className="grid gap-4 grid-cols-1 sm:grid-cols-3">
        {topCards.map((card) => (
          <Card key={card.title} className="hover:shadow-md transition-shadow">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">{card.title}</p>
                  <p className="text-3xl font-bold mt-1">{card.value.toLocaleString()}</p>
                  {card.sub && (
                    <div className="flex items-center gap-1 mt-1">
                      {card.sub.includes('+') ? (
                        <TrendingUp className="size-3 text-green-600" />
                      ) : card.sub.includes('-') ? (
                        <TrendingDown className="size-3 text-red-600" />
                      ) : null}
                      <p className={`text-xs ${card.sub.includes('+') ? 'text-green-600' : card.sub.includes('-') ? 'text-red-600' : 'text-muted-foreground'}`}>
                        {card.sub}
                      </p>
                    </div>
                  )}
                </div>
                <div className={`flex size-12 items-center justify-center rounded-xl ${card.bg}`}>
                  <card.icon className={`size-6 ${card.color}`} />
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Users by Role Distribution */}
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <Shield className="size-4 text-muted-foreground" />
              <CardTitle className="text-base">Users by Role</CardTitle>
            </div>
          </CardHeader>
          <CardContent>
            {data.roleDistribution.length > 0 ? (
              <div className="space-y-3">
                {data.roleDistribution.map((item) => (
                  <div key={item.role} className="space-y-1">
                    <div className="flex items-center justify-between text-sm">
                      <div className="flex items-center gap-2">
                        <div
                          className="size-3 rounded-full"
                          style={{ backgroundColor: item.color }}
                        />
                        <span className="font-medium">{item.label}</span>
                      </div>
                      <span className="text-muted-foreground">{item.count}</span>
                    </div>
                    <div className="h-2 rounded-full bg-muted overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all duration-500"
                        style={{
                          width: `${(item.count / maxRoleCount) * 100}%`,
                          backgroundColor: item.color,
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-muted-foreground text-center py-4">No role data available</p>
            )}
          </CardContent>
        </Card>

        {/* Users by Status Distribution */}
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <Activity className="size-4 text-muted-foreground" />
              <CardTitle className="text-base">Users by Status</CardTitle>
            </div>
          </CardHeader>
          <CardContent>
            {data.statusDistribution.length > 0 ? (
              <div className="space-y-4">
                {/* Visual bar */}
                <div className="flex rounded-lg overflow-hidden h-8">
                  {data.statusDistribution.map((item) => {
                    const pct = (item.count / totalStatusCount) * 100;
                    return (
                      <div
                        key={item.status}
                        className={`${STATUS_COLORS[item.status] || 'bg-gray-400'} transition-all duration-500 flex items-center justify-center`}
                        style={{ width: `${pct}%` }}
                        title={`${STATUS_LABELS[item.status] || item.status}: ${item.count}`}
                      >
                        {pct > 10 && (
                          <span className="text-white text-[10px] font-medium">{Math.round(pct)}%</span>
                        )}
                      </div>
                    );
                  })}
                </div>
                {/* Legend */}
                <div className="grid grid-cols-2 gap-2">
                  {data.statusDistribution.map((item) => (
                    <div key={item.status} className="flex items-center gap-2 text-sm">
                      <div className={`size-3 rounded-full ${STATUS_COLORS[item.status] || 'bg-gray-400'}`} />
                      <span className="text-muted-foreground">{STATUS_LABELS[item.status] || item.status}</span>
                      <Badge variant="secondary" className="text-[10px] ml-auto">{item.count}</Badge>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <p className="text-sm text-muted-foreground text-center py-4">No status data available</p>
            )}
          </CardContent>
        </Card>

        {/* Registration Trend */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <div className="flex items-center gap-2">
              <TrendingUp className="size-4 text-muted-foreground" />
              <CardTitle className="text-base">Registration Trend (Last 12 Months)</CardTitle>
            </div>
          </CardHeader>
          <CardContent>
            {data.userGrowth.length > 0 ? (
              <div className="space-y-2">
                <div className="flex items-end gap-1 h-48">
                  {data.userGrowth.map((point) => {
                    const heightPct = (point.new / maxGrowthNew) * 100;
                    return (
                      <div key={point.month} className="flex-1 flex flex-col items-center gap-1 min-w-0">
                        <span className="text-[10px] text-muted-foreground font-medium">
                          {point.new > 0 ? point.new : ''}
                        </span>
                        <div className="w-full flex flex-col justify-end" style={{ height: '140px' }}>
                          <div
                            className="w-full bg-emerald-500 rounded-t transition-all duration-500 hover:bg-emerald-600 min-h-[2px]"
                            style={{ height: `${Math.max(heightPct, 1)}%` }}
                            title={`${point.month}: ${point.new} new users`}
                          />
                        </div>
                        <span className="text-[9px] text-muted-foreground truncate w-full text-center">
                          {point.month}
                        </span>
                      </div>
                    );
                  })}
                </div>
                <div className="flex items-center gap-4 text-xs text-muted-foreground pt-2 border-t">
                  <span>Total users: {data.stats.totalUsers.toLocaleString()}</span>
                  <span>New this month: {data.stats.newThisMonth}</span>
                  <span>
                    Growth:{' '}
                    <span className={data.stats.growthPercent >= 0 ? 'text-green-600' : 'text-red-600'}>
                      {data.stats.growthPercent >= 0 ? '+' : ''}{data.stats.growthPercent}%
                    </span>
                  </span>
                </div>
              </div>
            ) : (
              <p className="text-sm text-muted-foreground text-center py-4">No growth data available</p>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Extra Stats */}
      <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardContent className="p-4 flex items-center gap-3">
            <div className="flex size-10 items-center justify-center rounded-lg bg-green-50 dark:bg-green-950/30">
              <UserCheck className="size-5 text-green-600" />
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Recently Active (30d)</p>
              <p className="text-lg font-bold">{data.stats.recentlyActive}</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 flex items-center gap-3">
            <div className="flex size-10 items-center justify-center rounded-lg bg-purple-50 dark:bg-purple-950/30">
              <Shield className="size-5 text-purple-600" />
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Email Verified</p>
              <p className="text-lg font-bold">{data.stats.verifiedEmails} <span className="text-xs text-muted-foreground">({data.stats.verificationRate}%)</span></p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 flex items-center gap-3">
            <div className="flex size-10 items-center justify-center rounded-lg bg-amber-50 dark:bg-amber-950/30">
              <Shield className="size-5 text-amber-600" />
            </div>
            <div>
              <p className="text-xs text-muted-foreground">2FA Enabled</p>
              <p className="text-lg font-bold">{data.stats.twoFactorEnabled} <span className="text-xs text-muted-foreground">({data.stats.twoFactorRate}%)</span></p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 flex items-center gap-3">
            <div className="flex size-10 items-center justify-center rounded-lg bg-red-50 dark:bg-red-950/30">
              <Users className="size-5 text-red-600" />
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Suspended / Banned</p>
              <p className="text-lg font-bold">{data.stats.suspendedUsers + data.stats.bannedUsers}</p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
