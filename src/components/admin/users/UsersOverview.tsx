'use client';

import {
  ArrowRight,
  BarChart3,
  Key,
  List,
  Shield,
  UserCheck,
  UserPlus,
  Users,
  UserX,
} from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { formatDate, getStatusColor, timeAgo } from '@/lib/utils-ecommerce';
import { useUIStore, type AdminSection } from '@/stores/ui-store';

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

interface RecentUser {
  id: string;
  name: string | null;
  email: string;
  role: string;
  avatar: string | null;
  status: string;
  createdAt: string;
  lastLoginAt: string | null;
}

interface AnalyticsData {
  stats: AnalyticsStats;
  recentUsers?: RecentUser[];
}

const QUICK_LINKS: { id: AdminSection; label: string; icon: React.ElementType; description: string }[] = [
  { id: 'users-all', label: 'All Users', icon: List, description: 'Manage user accounts' },
  { id: 'users-roles', label: 'Roles', icon: Shield, description: 'Configure user roles' },
  { id: 'users-permissions', label: 'Permissions', icon: Key, description: 'Manage permissions' },
  { id: 'users-analytics', label: 'Analytics', icon: BarChart3, description: 'User statistics' },
];

const ROLE_LABELS: Record<string, string> = {
  super_admin: 'Super Admin',
  admin: 'Admin',
  manager: 'Manager',
  staff: 'Staff',
  vendor: 'Vendor',
  customer: 'Customer',
  support_agent: 'Support Agent',
  finance_manager: 'Finance Manager',
  marketing_manager: 'Marketing Manager',
};

export function UsersOverview() {
  const { setAdminSection } = useUIStore();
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
        // Fetch recent users
        const usersRes = await fetch('/api/admin/users?limit=5&sort=createdAt&order=desc');
        let recentUsers: RecentUser[] = [];
        if (usersRes.ok) {
          const usersJson = await usersRes.json();
          recentUsers = usersJson.users || [];
        }
        setData({ stats: json.stats, recentUsers });
      }
    } catch (error) {
      console.error('Failed to fetch analytics:', error);
    } finally {
      setLoading(false);
    }
  };

  const statsCards = [
    {
      title: 'Total Users',
      value: data?.stats.totalUsers ?? 0,
      icon: Users,
      color: 'text-emerald-600',
      bg: 'bg-emerald-50 dark:bg-emerald-950/30',
    },
    {
      title: 'Active Users',
      value: data?.stats.activeUsers ?? 0,
      icon: UserCheck,
      color: 'text-green-600',
      bg: 'bg-green-50 dark:bg-green-950/30',
    },
    {
      title: 'New Registrations (30d)',
      value: data?.stats.newRegistrations ?? 0,
      icon: UserPlus,
      color: 'text-blue-600',
      bg: 'bg-blue-50 dark:bg-blue-950/30',
      sub: data?.stats.growthPercent !== undefined ? `${data.stats.growthPercent >= 0 ? '+' : ''}${data.stats.growthPercent}% growth` : undefined,
    },
    {
      title: 'Suspended Users',
      value: data?.stats.suspendedUsers ?? 0,
      icon: UserX,
      color: 'text-red-600',
      bg: 'bg-red-50 dark:bg-red-950/30',
    },
  ];

  const getInitials = (name: string | null, email: string) => {
    if (name) {
      return name.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2);
    }
    return email.slice(0, 2).toUpperCase();
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
          {[...Array(4)].map((_, i) => (
            <Card key={i}>
              <CardContent className="p-6">
                <Skeleton className="h-20 w-full" />
              </CardContent>
            </Card>
          ))}
        </div>
        <div className="grid gap-6 lg:grid-cols-2">
          <Card>
            <CardContent className="p-6">
              <Skeleton className="h-64 w-full" />
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-6">
              <Skeleton className="h-64 w-full" />
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Stats Cards */}
      <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
        {statsCards.map((card) => (
          <Card key={card.title} className="hover:shadow-md transition-shadow">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">{card.title}</p>
                  <p className="text-3xl font-bold mt-1">{card.value.toLocaleString()}</p>
                  {card.sub && (
                    <p className={`text-xs mt-1 ${card.sub.startsWith('+') ? 'text-green-600' : 'text-red-600'}`}>
                      {card.sub}
                    </p>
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
        {/* Quick Links */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Quick Navigation</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {QUICK_LINKS.map((link) => (
              <button
                key={link.id}
                onClick={() => setAdminSection(link.id)}
                className="flex items-center justify-between w-full p-3 rounded-lg hover:bg-muted/50 transition-colors text-left"
              >
                <div className="flex items-center gap-3">
                  <div className="flex size-9 items-center justify-center rounded-lg bg-muted">
                    <link.icon className="size-4 text-muted-foreground" />
                  </div>
                  <div>
                    <p className="text-sm font-medium">{link.label}</p>
                    <p className="text-xs text-muted-foreground">{link.description}</p>
                  </div>
                </div>
                <ArrowRight className="size-4 text-muted-foreground" />
              </button>
            ))}
          </CardContent>
        </Card>

        {/* Recent Users */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-lg">Recent Users</CardTitle>
            <button
              onClick={() => setAdminSection('users-all')}
              className="text-sm text-emerald-600 hover:text-emerald-700 font-medium flex items-center gap-1"
            >
              View all <ArrowRight className="size-3" />
            </button>
          </CardHeader>
          <CardContent>
            {data?.recentUsers && data.recentUsers.length > 0 ? (
              <div className="space-y-3">
                {data.recentUsers.map((user) => (
                  <div key={user.id} className="flex items-center gap-3 p-2 rounded-lg hover:bg-muted/50">
                    <Avatar className="size-9">
                      <AvatarImage src={user.avatar || undefined} />
                      <AvatarFallback className="text-xs">
                        {getInitials(user.name, user.email)}
                      </AvatarFallback>
                    </Avatar>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <p className="text-sm font-medium truncate">{user.name || user.email}</p>
                        <Badge variant="secondary" className="text-[10px] px-1.5 py-0">
                          {ROLE_LABELS[user.role] || user.role}
                        </Badge>
                      </div>
                      <p className="text-xs text-muted-foreground truncate">{user.email}</p>
                    </div>
                    <div className="text-right flex-shrink-0">
                      <Badge className={`text-[10px] ${getStatusColor(user.status)}`} variant="secondary">
                        {user.status}
                      </Badge>
                      <p className="text-[10px] text-muted-foreground mt-1">
                        {user.lastLoginAt ? timeAgo(user.lastLoginAt) : 'Never logged in'}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8 text-muted-foreground">
                <Users className="size-8 mx-auto mb-2 opacity-50" />
                <p className="text-sm">No users found</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Additional Stats Row */}
      <div className="grid gap-4 grid-cols-1 sm:grid-cols-3">
        <Card>
          <CardContent className="p-4 flex items-center gap-3">
            <div className="flex size-10 items-center justify-center rounded-lg bg-purple-50 dark:bg-purple-950/30">
              <Shield className="size-5 text-purple-600" />
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Email Verified</p>
              <p className="text-lg font-bold">{data?.stats.verificationRate ?? 0}%</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 flex items-center gap-3">
            <div className="flex size-10 items-center justify-center rounded-lg bg-amber-50 dark:bg-amber-950/30">
              <Key className="size-5 text-amber-600" />
            </div>
            <div>
              <p className="text-xs text-muted-foreground">2FA Enabled</p>
              <p className="text-lg font-bold">{data?.stats.twoFactorRate ?? 0}%</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 flex items-center gap-3">
            <div className="flex size-10 items-center justify-center rounded-lg bg-teal-50 dark:bg-teal-950/30">
              <UserCheck className="size-5 text-teal-600" />
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Active (30d)</p>
              <p className="text-lg font-bold">{data?.stats.activityRate ?? 0}%</p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
