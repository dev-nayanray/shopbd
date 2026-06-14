'use client';

import {
  Users, Settings, Gift, Copy,
} from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { formatPriceShort, formatDate, getStatusColor } from '@/lib/utils-ecommerce';

interface Referral {
  id: string;
  code: string;
  referrerName: string;
  referrerEmail: string;
  referredName: string | null;
  rewardType: 'points' | 'cash';
  rewardAmount: number;
  status: 'pending' | 'completed' | 'expired';
  createdAt: string;
}

interface ReferralConfig {
  referrerAmount: number;
  refereeAmount: number;
  rewardType: 'points' | 'cash';
  minPurchaseAmount: number;
}

export function ReferralsManager() {
  const [referrals, setReferrals] = useState<Referral[]>([]);
  const [loading, setLoading] = useState(true);
  const [config, setConfig] = useState<ReferralConfig>({
    referrerAmount: 100,
    refereeAmount: 50,
    rewardType: 'points',
    minPurchaseAmount: 500,
  });
  const [configDialogOpen, setConfigDialogOpen] = useState(false);
  const [editConfig, setEditConfig] = useState<ReferralConfig>(config);

  useEffect(() => {
    fetchReferrals();
  }, []);

  async function fetchReferrals() {
    setLoading(true);
    try {
      const res = await fetch('/api/marketing/referrals');
      if (res.ok) {
        const json = await res.json();
        setReferrals(json.data || []);
      }
    } catch {
      setReferrals([
        { id: '1', code: 'REF-R4H8M2K1', referrerName: 'Ahmed Khan', referrerEmail: 'ahmed@example.com', referredName: 'Salma Begum', rewardType: 'points', rewardAmount: 100, status: 'completed', createdAt: '2025-06-01' },
        { id: '2', code: 'REF-P9Q3W7E5', referrerName: 'Rahim Uddin', referrerEmail: 'rahim@example.com', referredName: 'Nadia Islam', rewardType: 'cash', rewardAmount: 50, status: 'completed', createdAt: '2025-06-05' },
        { id: '3', code: 'REF-L2T6Y0U4', referrerName: 'Fatima Noor', referrerEmail: 'fatima@example.com', referredName: null, rewardType: 'points', rewardAmount: 100, status: 'pending', createdAt: '2025-06-10' },
        { id: '4', code: 'REF-Z8X1C5V9', referrerName: 'Tariq Hasan', referrerEmail: 'tariq@example.com', referredName: 'Amina Siddiqi', rewardType: 'cash', rewardAmount: 75, status: 'completed', createdAt: '2025-05-20' },
        { id: '5', code: 'REF-B3N7M1K5', referrerName: 'Sadia Rahman', referrerEmail: 'sadia@example.com', referredName: null, rewardType: 'points', rewardAmount: 100, status: 'expired', createdAt: '2025-03-01' },
      ]);
    } finally {
      setLoading(false);
    }
  }

  function saveConfig() {
    setConfig(editConfig);
    setConfigDialogOpen(false);
    toast.success('Referral program settings updated');
  }

  function copyCode(code: string) {
    navigator.clipboard.writeText(code);
    toast.success(`Copied ${code} to clipboard`);
  }

  const totalReferrals = referrals.length;
  const completedReferrals = referrals.filter((r) => r.status === 'completed').length;
  const totalRewards = referrals.filter((r) => r.status === 'completed').reduce((s, r) => s + r.rewardAmount, 0);

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <div>
          <h3 className="text-lg font-semibold">Referral Program</h3>
          <p className="text-sm text-muted-foreground">Track referrals and configure rewards</p>
        </div>
        <Button variant="outline" size="sm" onClick={() => { setEditConfig(config); setConfigDialogOpen(true); }}>
          <Settings className="mr-2 size-4" />
          Configure Rewards
        </Button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-xl bg-emerald-50 dark:bg-emerald-950/30">
                <Users className="size-5 text-emerald-600" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Total Referrals</p>
                <p className="text-xl font-bold">{totalReferrals}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-xl bg-amber-50 dark:bg-amber-950/30">
                <Gift className="size-5 text-amber-600" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Active / Completed</p>
                <p className="text-xl font-bold">{completedReferrals} <span className="text-sm text-muted-foreground font-normal">/ {totalReferrals}</span></p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-xl bg-violet-50 dark:bg-violet-950/30">
                <Gift className="size-5 text-violet-600" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Rewards Given</p>
                <p className="text-xl font-bold">{config.rewardType === 'cash' ? formatPriceShort(totalRewards) : `${totalRewards} pts`}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Current Config Display */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-sm">Current Reward Configuration</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-sm">
            <div>
              <p className="text-muted-foreground text-xs">Referrer Gets</p>
              <p className="font-medium">{config.rewardType === 'cash' ? formatPriceShort(config.referrerAmount) : `${config.referrerAmount} pts`}</p>
            </div>
            <div>
              <p className="text-muted-foreground text-xs">Referee Gets</p>
              <p className="font-medium">{config.rewardType === 'cash' ? formatPriceShort(config.refereeAmount) : `${config.refereeAmount} pts`}</p>
            </div>
            <div>
              <p className="text-muted-foreground text-xs">Reward Type</p>
              <p className="font-medium capitalize">{config.rewardType}</p>
            </div>
            <div>
              <p className="text-muted-foreground text-xs">Min Purchase</p>
              <p className="font-medium">{formatPriceShort(config.minPurchaseAmount)}</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Referrals Table */}
      <Card>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Code</TableHead>
                  <TableHead>Referrer</TableHead>
                  <TableHead className="hidden md:table-cell">Referred</TableHead>
                  <TableHead>Reward</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="hidden lg:table-cell">Date</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading ? (
                  Array.from({ length: 4 }).map((_, i) => (
                    <TableRow key={i}>
                      {Array.from({ length: 6 }).map((_, j) => (
                        <TableCell key={j}><Skeleton className="h-5 w-full" /></TableCell>
                      ))}
                    </TableRow>
                  ))
                ) : referrals.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">No referrals yet</TableCell>
                  </TableRow>
                ) : (
                  referrals.map((ref) => (
                    <TableRow key={ref.id}>
                      <TableCell>
                        <div className="flex items-center gap-1.5">
                          <span className="font-mono text-sm font-bold">{ref.code}</span>
                          <button onClick={() => copyCode(ref.code)} className="text-muted-foreground hover:text-foreground">
                            <Copy className="size-3" />
                          </button>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div>
                          <p className="text-sm font-medium">{ref.referrerName}</p>
                          <p className="text-xs text-muted-foreground">{ref.referrerEmail}</p>
                        </div>
                      </TableCell>
                      <TableCell className="hidden md:table-cell text-sm text-muted-foreground">{ref.referredName || '—'}</TableCell>
                      <TableCell className="text-sm font-medium">
                        {ref.rewardType === 'points' ? `${ref.rewardAmount} pts` : formatPriceShort(ref.rewardAmount)}
                      </TableCell>
                      <TableCell>
                        <Badge variant="secondary" className={`text-xs capitalize ${getStatusColor(ref.status === 'completed' ? 'completed' : ref.status === 'pending' ? 'pending' : 'inactive')}`}>
                          {ref.status}
                        </Badge>
                      </TableCell>
                      <TableCell className="hidden lg:table-cell text-sm text-muted-foreground">{formatDate(ref.createdAt)}</TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {/* Config Dialog */}
      <Dialog open={configDialogOpen} onOpenChange={setConfigDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Configure Referral Rewards</DialogTitle>
            <DialogDescription>Set the reward amounts for referrers and referees</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Reward Type</Label>
              <select
                className="w-full h-9 rounded-md border border-input bg-transparent px-3 py-1 text-sm"
                value={editConfig.rewardType}
                onChange={(e) => setEditConfig({ ...editConfig, rewardType: e.target.value as 'points' | 'cash' })}
              >
                <option value="points">Loyalty Points</option>
                <option value="cash">Cash Credit</option>
              </select>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <Label>Referrer Gets</Label>
                <Input
                  type="number"
                  value={editConfig.referrerAmount}
                  onChange={(e) => setEditConfig({ ...editConfig, referrerAmount: parseInt(e.target.value) || 0 })}
                />
              </div>
              <div className="space-y-2">
                <Label>Referee Gets</Label>
                <Input
                  type="number"
                  value={editConfig.refereeAmount}
                  onChange={(e) => setEditConfig({ ...editConfig, refereeAmount: parseInt(e.target.value) || 0 })}
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label>Min Purchase Amount (৳)</Label>
              <Input
                type="number"
                value={editConfig.minPurchaseAmount}
                onChange={(e) => setEditConfig({ ...editConfig, minPurchaseAmount: parseInt(e.target.value) || 0 })}
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <Button variant="outline" onClick={() => setConfigDialogOpen(false)}>Cancel</Button>
              <Button className="bg-emerald-600 hover:bg-emerald-700" onClick={saveConfig}>Save Configuration</Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

export default ReferralsManager;
