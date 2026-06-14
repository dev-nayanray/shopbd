'use client';

import {
  Star, Crown, Gem, Medal, Settings, ShoppingBag,
} from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Progress } from '@/components/ui/progress';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { formatPriceShort, formatDate } from '@/lib/utils-ecommerce';

interface LoyaltyTransaction {
  id: string;
  userName: string;
  points: number;
  type: 'earn' | 'redeem' | 'bonus';
  reason: string;
  createdAt: string;
}

interface PointsRule {
  id: string;
  action: string;
  points: number;
  isActive: boolean;
}

interface LoyaltyTier {
  name: string;
  icon: React.ElementType;
  minPoints: number;
  benefits: string[];
  color: string;
  bgColor: string;
}

interface RedemptionItem {
  id: string;
  name: string;
  pointsCost: number;
  value: number;
  redeemed: number;
}

const TIERS: LoyaltyTier[] = [
  { name: 'Bronze', icon: Medal, minPoints: 0, benefits: ['1x points on purchases', 'Birthday bonus'], color: 'text-amber-700', bgColor: 'bg-amber-50 dark:bg-amber-950/30' },
  { name: 'Silver', icon: Star, minPoints: 500, benefits: ['1.5x points on purchases', 'Free shipping on ৳1000+', 'Early access to deals'], color: 'text-gray-500', bgColor: 'bg-gray-50 dark:bg-gray-950/30' },
  { name: 'Gold', icon: Crown, minPoints: 2000, benefits: ['2x points on purchases', 'Free shipping on all orders', 'Priority customer support', 'Exclusive offers'], color: 'text-amber-500', bgColor: 'bg-amber-50 dark:bg-amber-950/30' },
  { name: 'Platinum', icon: Gem, minPoints: 5000, benefits: ['3x points on purchases', 'Free express shipping', 'VIP support line', 'Monthly surprise gifts', 'Double birthday bonus'], color: 'text-violet-600', bgColor: 'bg-violet-50 dark:bg-violet-950/30' },
];

export function LoyaltyManager() {
  const [transactions, setTransactions] = useState<LoyaltyTransaction[]>([]);
  const [rules, setRules] = useState<PointsRule[]>([]);
  const [redemptions, setRedemptions] = useState<RedemptionItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeSubTab, setActiveSubTab] = useState<'tiers' | 'rules' | 'activity' | 'redemptions'>('tiers');
  const [editRuleId, setEditRuleId] = useState<string | null>(null);
  const [editPoints, setEditPoints] = useState('');
  const [ruleDialogOpen, setRuleDialogOpen] = useState(false);

  useEffect(() => {
    fetchData();
  }, []);

  async function fetchData() {
    setLoading(true);
    try {
      const res = await fetch('/api/marketing/loyalty');
      if (res.ok) {
        const json = await res.json();
        setTransactions(json.data?.transactions || []);
      }
    } catch {
      setRules([
        { id: '1', action: 'Purchase', points: 10, isActive: true },
        { id: '2', action: 'Review', points: 25, isActive: true },
        { id: '3', action: 'Referral', points: 100, isActive: true },
        { id: '4', action: 'Social Share', points: 5, isActive: true },
        { id: '5', action: 'Daily Login', points: 2, isActive: true },
        { id: '6', action: 'Birthday Bonus', points: 50, isActive: true },
      ]);
      setTransactions([
        { id: '1', userName: 'Ahmed Khan', points: 50, type: 'earn', reason: 'Purchase ৳5,000', createdAt: '2025-06-10' },
        { id: '2', userName: 'Salma Begum', points: 25, type: 'earn', reason: 'Product review', createdAt: '2025-06-09' },
        { id: '3', userName: 'Rahim Uddin', points: -100, type: 'redeem', reason: '৳100 discount coupon', createdAt: '2025-06-08' },
        { id: '4', userName: 'Fatima Noor', points: 100, type: 'bonus', reason: 'Referral bonus', createdAt: '2025-06-07' },
        { id: '5', userName: 'Tariq Hasan', points: 10, type: 'earn', reason: 'Purchase ৳1,000', createdAt: '2025-06-06' },
      ]);
      setRedemptions([
        { id: '1', name: '৳50 Discount Coupon', pointsCost: 500, value: 50, redeemed: 120 },
        { id: '2', name: '৳100 Discount Coupon', pointsCost: 900, value: 100, redeemed: 85 },
        { id: '3', name: 'Free Shipping', pointsCost: 200, value: 80, redeemed: 210 },
        { id: '4', name: '৳250 Gift Card', pointsCost: 2200, value: 250, redeemed: 32 },
      ]);
    } finally {
      setLoading(false);
    }
  }

  function handleEditRule(rule: PointsRule) {
    setEditRuleId(rule.id);
    setEditPoints(String(rule.points));
    setRuleDialogOpen(true);
  }

  function saveRule() {
    setRules(rules.map((r) => r.id === editRuleId ? { ...r, points: parseInt(editPoints) || r.points } : r));
    setRuleDialogOpen(false);
    toast.success('Points rule updated');
  }

  const subTabs = [
    { value: 'tiers' as const, label: 'Member Tiers' },
    { value: 'rules' as const, label: 'Points Rules' },
    { value: 'activity' as const, label: 'Activity Log' },
    { value: 'redemptions' as const, label: 'Redemptions' },
  ];

  return (
    <div className="space-y-4">
      <div>
        <h3 className="text-lg font-semibold">Loyalty Program</h3>
        <p className="text-sm text-muted-foreground">Manage points, tiers, and rewards</p>
      </div>

      {/* Sub Tabs */}
      <div className="flex gap-1 border-b">
        {subTabs.map((tab) => (
          <button
            key={tab.value}
            onClick={() => setActiveSubTab(tab.value)}
            className={`px-3 py-2 text-sm font-medium transition-colors border-b-2 -mb-px ${
              activeSubTab === tab.value
                ? 'border-emerald-600 text-emerald-600'
                : 'border-transparent text-muted-foreground hover:text-foreground'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <Card key={i}><CardContent className="p-6"><Skeleton className="h-24 w-full" /></CardContent></Card>
          ))}
        </div>
      ) : (
        <>
          {/* Tiers */}
          {activeSubTab === 'tiers' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {TIERS.map((tier) => (
                <Card key={tier.name} className="relative overflow-hidden">
                  <CardContent className="p-5">
                    <div className="flex items-start gap-4">
                      <div className={`p-3 rounded-xl ${tier.bgColor}`}>
                        <tier.icon className={`size-6 ${tier.color}`} />
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center justify-between">
                          <h4 className={`font-bold ${tier.color}`}>{tier.name}</h4>
                          <Badge variant="secondary" className="text-xs">{tier.minPoints}+ pts</Badge>
                        </div>
                        <ul className="mt-2 space-y-1">
                          {tier.benefits.map((b) => (
                            <li key={b} className="text-xs text-muted-foreground flex items-center gap-1.5">
                              <div className="size-1 rounded-full bg-emerald-500" />
                              {b}
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}

          {/* Points Rules */}
          {activeSubTab === 'rules' && (
            <Card>
              <CardContent className="p-0">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Action</TableHead>
                      <TableHead>Points Earned</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead className="w-[80px]">Edit</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {rules.map((rule) => (
                      <TableRow key={rule.id}>
                        <TableCell className="font-medium text-sm">{rule.action}</TableCell>
                        <TableCell className="text-sm font-bold text-emerald-600">+{rule.points} pts</TableCell>
                        <TableCell>
                          <Badge variant="secondary" className={`text-xs ${rule.isActive ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/30 dark:text-emerald-400' : 'bg-gray-100 text-gray-800 dark:bg-gray-950/30 dark:text-gray-400'}`}>
                            {rule.isActive ? 'Active' : 'Inactive'}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <Button variant="ghost" size="sm" className="size-7" onClick={() => handleEditRule(rule)}>
                            <Settings className="size-3.5" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          )}

          {/* Activity Log */}
          {activeSubTab === 'activity' && (
            <Card>
              <CardContent className="p-0">
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>User</TableHead>
                        <TableHead>Points</TableHead>
                        <TableHead>Type</TableHead>
                        <TableHead className="hidden md:table-cell">Reason</TableHead>
                        <TableHead className="hidden lg:table-cell">Date</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {transactions.length === 0 ? (
                        <TableRow>
                          <TableCell colSpan={5} className="text-center py-8 text-muted-foreground">No loyalty transactions yet</TableCell>
                        </TableRow>
                      ) : (
                        transactions.map((tx) => (
                          <TableRow key={tx.id}>
                            <TableCell className="text-sm font-medium">{tx.userName}</TableCell>
                            <TableCell className="text-sm font-bold">
                              <span className={tx.points >= 0 ? 'text-emerald-600' : 'text-red-600'}>
                                {tx.points >= 0 ? '+' : ''}{tx.points}
                              </span>
                            </TableCell>
                            <TableCell>
                              <Badge variant="secondary" className="text-xs capitalize">{tx.type}</Badge>
                            </TableCell>
                            <TableCell className="hidden md:table-cell text-sm text-muted-foreground">{tx.reason}</TableCell>
                            <TableCell className="hidden lg:table-cell text-sm text-muted-foreground">{formatDate(tx.createdAt)}</TableCell>
                          </TableRow>
                        ))
                      )}
                    </TableBody>
                  </Table>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Redemption Catalog */}
          {activeSubTab === 'redemptions' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {redemptions.map((item) => (
                <Card key={item.id}>
                  <CardContent className="p-5">
                    <div className="flex items-start justify-between">
                      <div className="flex items-center gap-3">
                        <div className="p-2 rounded-xl bg-emerald-50 dark:bg-emerald-950/30">
                          <ShoppingBag className="size-5 text-emerald-600" />
                        </div>
                        <div>
                          <p className="font-medium text-sm">{item.name}</p>
                          <p className="text-xs text-muted-foreground">{item.pointsCost} points • {formatPriceShort(item.value)} value</p>
                        </div>
                      </div>
                      <Badge variant="secondary" className="text-xs">{item.redeemed} redeemed</Badge>
                    </div>
                    <div className="mt-3">
                      <div className="flex justify-between text-xs text-muted-foreground mb-1">
                        <span>Redemption value</span>
                        <span>1 pt ≈ {formatPriceShort(Math.round(item.value / item.pointsCost * 100) / 100)}</span>
                      </div>
                      <Progress value={Math.min((item.redeemed / 300) * 100, 100)} className="h-1.5" />
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </>
      )}

      {/* Edit Rule Dialog */}
      <Dialog open={ruleDialogOpen} onOpenChange={setRuleDialogOpen}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle>Edit Points Rule</DialogTitle>
            <DialogDescription>Adjust the points awarded for this action</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Points Amount</Label>
              <Input type="number" value={editPoints} onChange={(e) => setEditPoints(e.target.value)} />
            </div>
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setRuleDialogOpen(false)}>Cancel</Button>
              <Button className="bg-emerald-600 hover:bg-emerald-700" onClick={saveRule}>Save</Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

export default LoyaltyManager;
