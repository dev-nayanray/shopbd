'use client';

import {
  Trophy,
  Star,
  Gift,
  Zap,
} from 'lucide-react';
import React, { useState, useEffect } from 'react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
} from 'recharts';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from '@/components/ui/table';


interface LoyaltyData {
  totalPoints: number;
  avgPoints: number;
  maxPoints: number;
  membersWithPoints: number;
}

interface TopLoyaltyUser {
  id: string;
  name: string | null;
  email: string;
  loyaltyPoints: number;
}

export function LoyaltyProgram() {
  const [loyaltyData, setLoyaltyData] = useState<LoyaltyData | null>(null);
  const [topUsers, setTopUsers] = useState<TopLoyaltyUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [earnRate, setEarnRate] = useState('1');
  const [bonusMultiplier, setBonusMultiplier] = useState('2');

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [analyticsRes, customersRes] = await Promise.all([
          fetch('/api/admin/customers/analytics'),
          fetch('/api/admin/customers?limit=10&sortBy=loyaltyPoints&sortOrder=desc'),
        ]);
        const analyticsJson = await analyticsRes.json();
        const customersJson = await customersRes.json();

        setLoyaltyData(analyticsJson.loyalty || null);
        setTopUsers(
          (customersJson.customers || []).map((c: { id: string; name: string | null; email: string; loyaltyPoints: number }) => ({
            id: c.id,
            name: c.name,
            email: c.email,
            loyaltyPoints: c.loyaltyPoints,
          }))
        );
      } catch (err) {
        console.error('Error fetching loyalty data:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const getInitials = (name: string | null) => {
    if (!name) return '?';
    return name.split(' ').map((n) => n[0]).join('').toUpperCase().slice(0, 2);
  };

  if (loading) {
    return (
      <div className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-28" />
          ))}
        </div>
        <Skeleton className="h-64" />
      </div>
    );
  }

  const leaderboardData = topUsers.slice(0, 8).map((u) => ({
    name: u.name || 'N/A',
    points: u.loyaltyPoints,
  }));

  return (
    <div className="space-y-6">
      {/* Stats Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardContent className="p-4 flex items-center gap-3">
            <div className="flex size-10 items-center justify-center rounded-lg bg-amber-50 dark:bg-amber-950/20">
              <Trophy className="size-5 text-amber-600 dark:text-amber-400" />
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Total Points Issued</p>
              <p className="text-xl font-bold">{loyaltyData?.totalPoints?.toLocaleString() || 0}</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 flex items-center gap-3">
            <div className="flex size-10 items-center justify-center rounded-lg bg-emerald-50 dark:bg-emerald-950/20">
              <Star className="size-5 text-emerald-600 dark:text-emerald-400" />
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Avg Points/Customer</p>
              <p className="text-xl font-bold">{loyaltyData?.avgPoints || 0}</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 flex items-center gap-3">
            <div className="flex size-10 items-center justify-center rounded-lg bg-blue-50 dark:bg-blue-950/20">
              <Zap className="size-5 text-blue-600 dark:text-blue-400" />
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Highest Balance</p>
              <p className="text-xl font-bold">{loyaltyData?.maxPoints?.toLocaleString() || 0}</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 flex items-center gap-3">
            <div className="flex size-10 items-center justify-center rounded-lg bg-purple-50 dark:bg-purple-950/20">
              <Gift className="size-5 text-purple-600 dark:text-purple-400" />
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Active Members</p>
              <p className="text-xl font-bold">{loyaltyData?.membersWithPoints || 0}</p>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        {/* Points Leaderboard Chart */}
        <Card>
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <CardTitle className="text-base flex items-center gap-2">
                <Trophy className="size-4 text-amber-600" /> Points Leaderboard
              </CardTitle>
              <Button variant="outline" size="sm" onClick={() => setSettingsOpen(true)}>
                Configure Rules
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={leaderboardData} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                <XAxis type="number" tick={{ fontSize: 11 }} />
                <YAxis dataKey="name" type="category" width={80} tick={{ fontSize: 11 }} />
                <Tooltip
                  contentStyle={{ borderRadius: '8px', border: '1px solid hsl(var(--border))' }}
                  formatter={(value: number) => [`${value} pts`, 'Points']}
                />
                <Bar dataKey="points" fill="#f59e0b" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Top Users Table */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base">Top Loyalty Members</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <div className="max-h-80 overflow-y-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Rank</TableHead>
                    <TableHead>Customer</TableHead>
                    <TableHead>Points</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {topUsers.map((user, idx) => (
                    <TableRow key={user.id}>
                      <TableCell>
                        {idx < 3 ? (
                          <Badge className={`text-xs ${
                            idx === 0 ? 'bg-amber-100 text-amber-700 dark:bg-amber-950/30 dark:text-amber-400' :
                            idx === 1 ? 'bg-gray-200 text-gray-700 dark:bg-gray-800 dark:text-gray-300' :
                            'bg-orange-100 text-orange-700 dark:bg-orange-950/30 dark:text-orange-400'
                          }`}>
                            #{idx + 1}
                          </Badge>
                        ) : (
                          <span className="text-sm text-muted-foreground">#{idx + 1}</span>
                        )}
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <Avatar className="size-7">
                            <AvatarFallback className="bg-amber-100 dark:bg-amber-950/30 text-amber-700 dark:text-amber-400 text-xs">
                              {getInitials(user.name)}
                            </AvatarFallback>
                          </Avatar>
                          <div>
                            <p className="text-sm font-medium">{user.name || 'N/A'}</p>
                            <p className="text-xs text-muted-foreground">{user.email}</p>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell className="font-medium">{user.loyaltyPoints.toLocaleString()}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Loyalty Rules Dialog */}
      <Dialog open={settingsOpen} onOpenChange={setSettingsOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Loyalty Program Rules</DialogTitle>
            <DialogDescription>Configure how customers earn and spend points</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label>Earn Rate (points per ৳100 spent)</Label>
              <Input type="number" value={earnRate} onChange={(e) => setEarnRate(e.target.value)} />
            </div>
            <div>
              <Label>Bonus Multiplier (for special events)</Label>
              <Input type="number" value={bonusMultiplier} onChange={(e) => setBonusMultiplier(e.target.value)} />
            </div>
            <div className="rounded-lg bg-muted/50 p-3 text-sm space-y-1">
              <p className="font-medium">Current Rules</p>
              <p className="text-muted-foreground">• 1 point per ৳100 spent</p>
              <p className="text-muted-foreground">• 2x points on first purchase</p>
              <p className="text-muted-foreground">• 500 pts bonus on referral</p>
              <p className="text-muted-foreground">• Points expire after 12 months</p>
            </div>
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setSettingsOpen(false)}>Cancel</Button>
              <Button onClick={() => setSettingsOpen(false)} className="bg-emerald-600 hover:bg-emerald-700">Save</Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

export default LoyaltyProgram;
