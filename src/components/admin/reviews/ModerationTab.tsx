'use client';

import { CheckCircle2, XCircle, Shield, Plus, Trash2 } from 'lucide-react';
import React, { useState } from 'react';
import { toast } from 'sonner';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Separator } from '@/components/ui/separator';
import { Switch } from '@/components/ui/switch';
import type { ReviewItem, ModerationRule } from './types';

interface ModerationTabProps {
  pendingReviews: ReviewItem[];
  moderationRules: ModerationRule[];
  onRefresh: () => void;
}

export default function ModerationTab({ pendingReviews, moderationRules, onRefresh }: ModerationTabProps) {
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [rules, setRules] = useState<ModerationRule[]>(moderationRules);
  const [newRuleType, setNewRuleType] = useState<'keyword' | 'min_length' | 'max_links'>('keyword');
  const [newRuleValue, setNewRuleValue] = useState('');
  const [newRuleAction, setNewRuleAction] = useState<'flag' | 'reject'>('flag');

  const toggleSelect = (id: string) => {
    const next = new Set(selectedIds);
    if (next.has(id)) next.delete(id); else next.add(id);
    setSelectedIds(next);
  };

  const toggleAll = () => {
    if (selectedIds.size === pendingReviews.length) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(pendingReviews.map(r => r.id)));
    }
  };

  const handleBulkApprove = async () => {
    try {
      await Promise.all(Array.from(selectedIds).map(id =>
        fetch(`/api/admin/reviews/${id}`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ isApproved: true, status: 'published' }) })
      ));
      toast.success(`${selectedIds.size} reviews approved`);
      setSelectedIds(new Set());
      onRefresh();
    } catch { toast.error('Failed to approve reviews'); }
  };

  const handleBulkReject = async () => {
    try {
      await Promise.all(Array.from(selectedIds).map(id =>
        fetch(`/api/admin/reviews/${id}`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ status: 'hidden' }) })
      ));
      toast.success(`${selectedIds.size} reviews rejected`);
      setSelectedIds(new Set());
      onRefresh();
    } catch { toast.error('Failed to reject reviews'); }
  };

  const handleAddRule = () => {
    if (!newRuleValue) { toast.error('Rule value is required'); return; }
    const newRule: ModerationRule = {
      id: Date.now().toString(),
      type: newRuleType,
      value: newRuleValue,
      action: newRuleAction,
      isActive: true,
    };
    setRules([...rules, newRule]);
    setNewRuleValue('');
    toast.success('Rule added');
  };

  const handleDeleteRule = (id: string) => {
    setRules(rules.filter(r => r.id !== id));
    toast.success('Rule deleted');
  };

  const handleToggleRule = (id: string) => {
    setRules(rules.map(r => r.id === id ? { ...r, isActive: !r.isActive } : r));
  };

  return (
    <div className="space-y-6">
      {/* Pending Reviews Queue */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-base">Pending Reviews Queue</CardTitle>
              <CardDescription>{pendingReviews.length} reviews awaiting moderation</CardDescription>
            </div>
            {selectedIds.size > 0 && (
              <div className="flex items-center gap-2">
                <span className="text-sm text-muted-foreground">{selectedIds.size} selected</span>
                <Button size="sm" onClick={handleBulkApprove} className="bg-emerald-600 hover:bg-emerald-700">
                  <CheckCircle2 className="h-4 w-4 mr-1" /> Approve
                </Button>
                <Button size="sm" variant="destructive" onClick={handleBulkReject}>
                  <XCircle className="h-4 w-4 mr-1" /> Reject
                </Button>
              </div>
            )}
          </div>
        </CardHeader>
        <CardContent>
          {pendingReviews.length === 0 ? (
            <p className="text-sm text-muted-foreground text-center py-8">No pending reviews</p>
          ) : (
            <div className="space-y-2 max-h-96 overflow-y-auto">
              <div className="flex items-center gap-2 pb-2 border-b">
                <input type="checkbox" checked={selectedIds.size === pendingReviews.length && pendingReviews.length > 0} onChange={toggleAll} className="rounded" />
                <span className="text-sm text-muted-foreground">Select all</span>
              </div>
              {pendingReviews.map((review) => (
                <div key={review.id} className="flex items-start gap-3 p-3 rounded-lg border">
                  <input type="checkbox" checked={selectedIds.has(review.id)} onChange={() => toggleSelect(review.id)} className="mt-1 rounded" />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-medium">{review.userName}</span>
                      <span className="text-xs text-muted-foreground">on {review.productName}</span>
                    </div>
                    <p className="text-sm mt-1 line-clamp-2">{review.comment}</p>
                    <div className="flex items-center gap-2 mt-1">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <span key={i} className={`text-xs ${i < review.rating ? 'text-amber-400' : 'text-gray-300'}`}>★</span>
                      ))}
                    </div>
                  </div>
                  <div className="flex gap-1 shrink-0">
                    <Button variant="ghost" size="icon" className="h-8 w-8" onClick={async () => {
                      await fetch(`/api/admin/reviews/${review.id}`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ isApproved: true, status: 'published' }) });
                      toast.success('Approved'); onRefresh();
                    }}>
                      <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                    </Button>
                    <Button variant="ghost" size="icon" className="h-8 w-8" onClick={async () => {
                      await fetch(`/api/admin/reviews/${review.id}`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ status: 'hidden' }) });
                      toast.success('Rejected'); onRefresh();
                    }}>
                      <XCircle className="h-4 w-4 text-red-500" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Auto-Moderation Rules */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <Shield className="h-4 w-4" /> Auto-Moderation Rules
          </CardTitle>
          <CardDescription>Configure automatic review moderation</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-4 md:grid-cols-4 items-end">
            <div className="space-y-2">
              <Label>Rule Type</Label>
              <Select value={newRuleType} onValueChange={(v) => setNewRuleType(v as typeof newRuleType)}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="keyword">Block Keyword</SelectItem>
                  <SelectItem value="min_length">Min Length</SelectItem>
                  <SelectItem value="max_links">Max Links</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Value</Label>
              <Input value={newRuleValue} onChange={(e) => setNewRuleValue(e.target.value)} placeholder={newRuleType === 'keyword' ? 'e.g., spam' : 'e.g., 10'} />
            </div>
            <div className="space-y-2">
              <Label>Action</Label>
              <Select value={newRuleAction} onValueChange={(v) => setNewRuleAction(v as 'flag' | 'reject')}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="flag">Flag for Review</SelectItem>
                  <SelectItem value="reject">Auto Reject</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <Button onClick={handleAddRule} className="bg-emerald-600 hover:bg-emerald-700">
              <Plus className="h-4 w-4 mr-2" /> Add Rule
            </Button>
          </div>

          <Separator />

          <div className="space-y-2">
            {rules.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-4">No moderation rules</p>
            ) : (
              rules.map((rule) => (
                <div key={rule.id} className="flex items-center justify-between p-3 rounded-lg border">
                  <div className="flex items-center gap-3">
                    <Switch checked={rule.isActive} onCheckedChange={() => handleToggleRule(rule.id)} />
                    <div>
                      <p className="text-sm font-medium capitalize">{rule.type.replace('_', ' ')}: {rule.value}</p>
                      <p className="text-xs text-muted-foreground">Action: {rule.action === 'flag' ? 'Flag for review' : 'Auto reject'}</p>
                    </div>
                  </div>
                  <Badge variant={rule.isActive ? 'default' : 'secondary'} className="text-xs">{rule.isActive ? 'Active' : 'Inactive'}</Badge>
                  <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => handleDeleteRule(rule.id)}>
                    <Trash2 className="h-4 w-4 text-red-500" />
                  </Button>
                </div>
              ))
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
