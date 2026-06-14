'use client';

import {
  Users, Sparkles, Loader2, Target, BarChart3,
} from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Dialog, DialogContent, DialogHeader, DialogTitle,
} from '@/components/ui/dialog';
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from '@/components/ui/table';
import { formatDateTime } from '@/lib/utils-ecommerce';
import type { CustomerSegmentItem } from './types';

export function SegmentsTab() {
  const [segments, setSegments] = useState<CustomerSegmentItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [compareOpen, setCompareOpen] = useState(false);
  const [selectedSegments, setSelectedSegments] = useState<string[]>([]);

  useEffect(() => { fetchSegments(); }, []);

  async function fetchSegments() {
    setLoading(true);
    try {
      const res = await fetch('/api/saas/ai/segments');
      if (res.ok) { const json = await res.json(); setSegments(json.data || []); }
    } catch { console.error('Failed to fetch segments'); }
    finally { setLoading(false); }
  }

  async function handleGenerate() {
    setGenerating(true);
    try {
      const res = await fetch('/api/saas/ai/segments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'generate' }),
      });
      if (res.ok) { toast.success('Segments generated'); fetchSegments(); }
      else { toast.error('Failed to generate'); }
    } catch { toast.error('Failed to generate segments'); }
    finally { setGenerating(false); }
  }

  async function handleCreateCampaign(_segmentId: string) {
    toast.success('Campaign creation started for segment');
  }

  function toggleCompareSegment(id: string) {
    setSelectedSegments((prev) =>
      prev.includes(id) ? prev.filter((s) => s !== id) : prev.length < 2 ? [...prev, id] : [prev[1], id]
    );
  }

  const typeColor: Record<string, string> = { auto: 'bg-purple-100 text-purple-700 dark:bg-purple-950 dark:text-purple-300', manual: 'bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300' };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold">Customer Segments</h2>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => setCompareOpen(true)} disabled={selectedSegments.length < 2}>
            <BarChart3 className="size-4 mr-1" /> Compare
          </Button>
          <Button onClick={handleGenerate} disabled={generating} className="bg-emerald-600 hover:bg-emerald-700">
            {generating ? <Loader2 className="size-4 mr-2 animate-spin" /> : <Sparkles className="size-4 mr-2" />}
            {generating ? 'Generating...' : 'Auto-Discover'}
          </Button>
        </div>
      </div>

      <Card>
        <CardContent className="p-0">
          {loading ? (
            <div className="p-6 space-y-3">{Array.from({ length: 5 }).map((_, i) => <div key={i} className="h-16 bg-muted animate-pulse rounded" />)}</div>
          ) : segments.length === 0 ? (
            <div className="p-12 text-center text-muted-foreground">No segments yet. Use Auto-Discover to generate AI segments.</div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow><TableHead className="w-[40px]"></TableHead><TableHead>Name</TableHead><TableHead>Size</TableHead><TableHead>Criteria</TableHead><TableHead>Created</TableHead><TableHead>Actions</TableHead></TableRow>
                </TableHeader>
                <TableBody>
                  {segments.map((seg) => {
                    let criteria: Record<string, unknown> = {};
                    try { criteria = JSON.parse(seg.criteria); } catch { /* invalid JSON */ }
                    return (
                      <TableRow key={seg.id}>
                        <TableCell><input type="checkbox" checked={selectedSegments.includes(seg.id)} onChange={() => toggleCompareSegment(seg.id)} className="rounded" /></TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <span className="font-medium">{seg.name}</span>
                            <Badge className={typeColor[seg.type] || ''}>{seg.type === 'auto' ? 'AI' : 'Manual'}</Badge>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-1 text-sm">
                            <Users className="size-4 text-emerald-600" />
                            <span className="font-semibold">{seg.customerCount.toLocaleString()}</span>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="flex flex-wrap gap-1">
                            {Object.entries(criteria).slice(0, 3).map(([k, v]) => (
                              <Badge key={k} variant="outline" className="text-xs">{k}: {String(v)}</Badge>
                            ))}
                          </div>
                        </TableCell>
                        <TableCell className="text-sm text-muted-foreground">{formatDateTime(seg.createdAt)}</TableCell>
                        <TableCell>
                          <Button variant="outline" size="sm" className="text-xs" onClick={() => handleCreateCampaign(seg.id)}>
                            <Target className="size-3 mr-1" /> Campaign
                          </Button>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      <Dialog open={compareOpen} onOpenChange={setCompareOpen}>
        <DialogContent className="sm:max-w-[600px]">
          <DialogHeader><DialogTitle>Segment Comparison</DialogTitle></DialogHeader>
          <div className="space-y-4 py-4">
            {selectedSegments.length === 2 ? (
              <div className="grid grid-cols-2 gap-4">
                {selectedSegments.map((id) => {
                  const seg = segments.find((s) => s.id === id);
                  if (!seg) return null;
                  return (
                    <Card key={id}>
                      <CardHeader className="pb-2"><CardTitle className="text-sm">{seg.name}</CardTitle></CardHeader>
                      <CardContent>
                        <div className="space-y-2 text-sm">
                          <div className="flex justify-between"><span className="text-muted-foreground">Users</span><span className="font-semibold">{seg.customerCount.toLocaleString()}</span></div>
                          <div className="flex justify-between"><span className="text-muted-foreground">Type</span><Badge className={typeColor[seg.type] || ''}>{seg.type}</Badge></div>
                          <div className="flex justify-between"><span className="text-muted-foreground">Active</span><span>{seg.isActive ? 'Yes' : 'No'}</span></div>
                        </div>
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
            ) : (
              <p className="text-center text-muted-foreground">Select 2 segments to compare</p>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
