'use client';

import {
  Gift,
  Users,
  Link2,
  Copy,
  CheckCircle2,
  ArrowRight,
  ExternalLink,
} from 'lucide-react';
import React, { useState, useEffect } from 'react';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from '@/components/ui/table';
import { formatPriceShort } from '@/lib/utils-ecommerce';

interface ReferralData {
  total: number;
  completed: number;
  totalRewards: number;
}

interface ReferralRow {
  id: string;
  code: string;
  status: string;
  rewardType: string;
  rewardAmount: number;
  createdAt: string;
  referred: { id: string; name: string | null; email: string };
}

export function Referrals() {
  const [referralData, setReferralData] = useState<ReferralData | null>(null);
  const [_recentReferrals, setRecentReferrals] = useState<ReferralRow[]>([]);
  const [topReferrers, setTopReferrers] = useState<Array<{ id: string; name: string | null; email: string; referralCode: string | null; count: number }>>([]);
  const [loading, setLoading] = useState(true);
  const [copiedCode, setCopiedCode] = useState<string | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const analyticsRes = await fetch('/api/admin/customers/analytics');
        const analyticsJson = await analyticsRes.json();
        setReferralData(analyticsJson.referrals || null);

        // Fetch top referrers from customers
        const customersRes = await fetch('/api/admin/customers?limit=50');
        const customersJson = await customersRes.json();

        // Process referral data from customers
        const referrers: Array<{ id: string; name: string | null; email: string; referralCode: string | null; count: number }> = [];
        const allReferrals: ReferralRow[] = [];

        for (const customer of customersJson.customers || []) {
          if (customer.referralCode) {
            referrers.push({
              id: customer.id,
              name: customer.name,
              email: customer.email,
              referralCode: customer.referralCode,
              count: 0,
            });
          }
        }

        setTopReferrers(referrers.slice(0, 10));
        setRecentReferrals(allReferrals);
      } catch (err) {
        console.error('Error fetching referral data:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const copyCode = (code: string) => {
    navigator.clipboard.writeText(code);
    setCopiedCode(code);
    setTimeout(() => setCopiedCode(null), 2000);
  };

  const getInitials = (name: string | null) => {
    if (!name) return '?';
    return name.split(' ').map((n) => n[0]).join('').toUpperCase().slice(0, 2);
  };

  if (loading) {
    return (
      <div className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <Skeleton key={i} className="h-28" />
          ))}
        </div>
        <Skeleton className="h-64" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Stats Cards */}
      <div className="grid gap-4 sm:grid-cols-3">
        <Card>
          <CardContent className="p-4 flex items-center gap-3">
            <div className="flex size-10 items-center justify-center rounded-lg bg-emerald-50 dark:bg-emerald-950/20">
              <Users className="size-5 text-emerald-600 dark:text-emerald-400" />
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Total Referrals</p>
              <p className="text-xl font-bold">{referralData?.total || 0}</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 flex items-center gap-3">
            <div className="flex size-10 items-center justify-center rounded-lg bg-green-50 dark:bg-green-950/20">
              <CheckCircle2 className="size-5 text-green-600 dark:text-green-400" />
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Completed</p>
              <p className="text-xl font-bold">{referralData?.completed || 0}</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 flex items-center gap-3">
            <div className="flex size-10 items-center justify-center rounded-lg bg-amber-50 dark:bg-amber-950/20">
              <Gift className="size-5 text-amber-600 dark:text-amber-400" />
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Total Rewards</p>
              <p className="text-xl font-bold">{formatPriceShort(referralData?.totalRewards || 0)}</p>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        {/* Top Referrers */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base flex items-center gap-2">
              <Link2 className="size-4 text-emerald-600" /> Top Referrers
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <div className="max-h-80 overflow-y-auto">
              {topReferrers.length === 0 ? (
                <p className="text-center text-muted-foreground py-8">No referrers yet</p>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Customer</TableHead>
                      <TableHead>Referral Code</TableHead>
                      <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {topReferrers.map((user) => (
                      <TableRow key={user.id}>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <Avatar className="size-7">
                              <AvatarFallback className="bg-emerald-100 dark:bg-emerald-950/30 text-emerald-700 dark:text-emerald-400 text-xs">
                                {getInitials(user.name)}
                              </AvatarFallback>
                            </Avatar>
                            <div>
                              <p className="text-sm font-medium">{user.name || 'N/A'}</p>
                              <p className="text-xs text-muted-foreground">{user.email}</p>
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>
                          <code className="text-xs bg-muted px-2 py-1 rounded">{user.referralCode}</code>
                        </TableCell>
                        <TableCell>
                          <Button variant="ghost" size="sm" className="size-7" onClick={() => user.referralCode && copyCode(user.referralCode)}>
                            {copiedCode === user.referralCode ? (
                              <CheckCircle2 className="size-3.5 text-green-600" />
                            ) : (
                              <Copy className="size-3.5" />
                            )}
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Referral Network Visualization */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base flex items-center gap-2">
              <ExternalLink className="size-4 text-emerald-600" /> Referral Network
            </CardTitle>
          </CardHeader>
          <CardContent>
            {topReferrers.length === 0 ? (
              <p className="text-center text-muted-foreground py-8">No referral network yet</p>
            ) : (
              <div className="space-y-3 max-h-80 overflow-y-auto">
                {topReferrers.slice(0, 8).map((user) => (
                  <div key={user.id} className="flex items-center gap-3 p-3 rounded-lg border">
                    <Avatar className="size-8">
                      <AvatarFallback className="bg-emerald-100 dark:bg-emerald-950/30 text-emerald-700 dark:text-emerald-400 text-xs">
                        {getInitials(user.name)}
                      </AvatarFallback>
                    </Avatar>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate">{user.name || 'N/A'}</p>
                      <p className="text-xs text-muted-foreground">{user.referralCode}</p>
                    </div>
                    <ArrowRight className="size-4 text-muted-foreground shrink-0" />
                    <div className="text-right">
                      <Badge variant="secondary" className="text-xs bg-emerald-100 text-emerald-700 dark:bg-emerald-950/30 dark:text-emerald-400">
                        Active
                      </Badge>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

export default Referrals;
