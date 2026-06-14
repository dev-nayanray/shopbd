'use client';

import {
  Sparkles, Loader2,
} from 'lucide-react';
import React, { useState } from 'react';
import { toast } from 'sonner';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from '@/components/ui/table';

interface RecommendationResult {
  productId: string;
  name: string;
  reason: string;
  score: number;
  type: string;
}

export function RecommendationsTab() {
  const [userId, setUserId] = useState('');
  const [recommendations, setRecommendations] = useState<RecommendationResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [recType, setRecType] = useState('personalized');
  const [abTestEnabled, setAbTestEnabled] = useState(false);
  const [abTestSplit, setAbTestSplit] = useState(50);

  // Performance metrics (mock)
  const perfMetrics = { ctr: 12.4, conversion: 3.8, impressions: 45200, clicks: 5600 };

  async function generateRecommendations() {
    if (!userId) { toast.error('User ID is required'); return; }
    setLoading(true);
    setRecommendations([]);
    try {
      const res = await fetch('/api/saas/ai/recommendations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId, type: recType }),
      });
      if (res.ok) {
        const json = await res.json();
        setRecommendations(json.data?.recommendations || json.recommendations || []);
        toast.success('Recommendations generated');
      } else { toast.error('Failed to generate recommendations'); }
    } catch { toast.error('Failed to generate recommendations'); }
    finally { setLoading(false); }
  }

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card><CardHeader className="pb-2"><CardTitle className="text-sm text-muted-foreground">CTR</CardTitle></CardHeader><CardContent><div className="text-2xl font-bold text-emerald-600">{perfMetrics.ctr}%</div></CardContent></Card>
        <Card><CardHeader className="pb-2"><CardTitle className="text-sm text-muted-foreground">Conversion</CardTitle></CardHeader><CardContent><div className="text-2xl font-bold text-emerald-600">{perfMetrics.conversion}%</div></CardContent></Card>
        <Card><CardHeader className="pb-2"><CardTitle className="text-sm text-muted-foreground">Impressions</CardTitle></CardHeader><CardContent><div className="text-2xl font-bold">{perfMetrics.impressions.toLocaleString()}</div></CardContent></Card>
        <Card><CardHeader className="pb-2"><CardTitle className="text-sm text-muted-foreground">Clicks</CardTitle></CardHeader><CardContent><div className="text-2xl font-bold">{perfMetrics.clicks.toLocaleString()}</div></CardContent></Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Generate Recommendations</CardTitle>
          <CardDescription>Get AI-powered product recommendations for a user</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="space-y-2"><Label>User ID</Label><Input value={userId} onChange={(e) => setUserId(e.target.value)} placeholder="Enter user ID" /></div>
            <div className="space-y-2">
              <Label>Recommendation Type</Label>
              <Select value={recType} onValueChange={setRecType}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="personalized">Personalized</SelectItem>
                  <SelectItem value="similar">Similar Products</SelectItem>
                  <SelectItem value="frequently_bought">Frequently Bought Together</SelectItem>
                  <SelectItem value="trending">Trending</SelectItem>
                  <SelectItem value="bundle">Bundle</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="flex items-end">
              <Button className="bg-emerald-600 hover:bg-emerald-700 w-full" onClick={generateRecommendations} disabled={loading}>
                {loading ? <Loader2 className="size-4 mr-2 animate-spin" /> : <Sparkles className="size-4 mr-2" />}
                {loading ? 'Generating...' : 'Generate'}
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div><CardTitle className="text-base">A/B Testing</CardTitle><CardDescription>Test recommendation algorithms against each other</CardDescription></div>
            <Switch checked={abTestEnabled} onCheckedChange={setAbTestEnabled} />
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          {abTestEnabled && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Algorithm A</Label>
                <Select defaultValue="collaborative">
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent><SelectItem value="collaborative">Collaborative Filtering</SelectItem><SelectItem value="content_based">Content-Based</SelectItem><SelectItem value="hybrid">Hybrid</SelectItem></SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Algorithm B</Label>
                <Select defaultValue="content_based">
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent><SelectItem value="collaborative">Collaborative Filtering</SelectItem><SelectItem value="content_based">Content-Based</SelectItem><SelectItem value="hybrid">Hybrid</SelectItem></SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Traffic Split</Label>
                <div className="flex items-center gap-2"><Input type="number" value={abTestSplit} onChange={(e) => setAbTestSplit(parseInt(e.target.value) || 50)} min={10} max={90} className="w-20" /><span className="text-sm text-muted-foreground">/ {100 - abTestSplit}</span></div>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {loading && <div className="flex items-center justify-center p-12"><Loader2 className="size-8 animate-spin text-emerald-600" /><span className="ml-3 text-muted-foreground">AI is analyzing...</span></div>}

      {recommendations.length > 0 && !loading && (
        <Card>
          <CardHeader><CardTitle className="text-base">Recommendation Results</CardTitle><CardDescription>{recommendations.length} products recommended</CardDescription></CardHeader>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <Table>
                <TableHeader><TableRow><TableHead>Product</TableHead><TableHead>Type</TableHead><TableHead>Reason</TableHead><TableHead>Confidence</TableHead></TableRow></TableHeader>
                <TableBody>
                  {recommendations.map((rec, i) => (
                    <TableRow key={i}>
                      <TableCell className="font-medium">{rec.name || rec.productId}</TableCell>
                      <TableCell><Badge variant="outline" className="capitalize">{rec.type || recType}</Badge></TableCell>
                      <TableCell className="text-sm text-muted-foreground">{rec.reason}</TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <div className="h-2 rounded-full bg-muted w-20 overflow-hidden"><div className="h-full rounded-full bg-emerald-500" style={{ width: `${rec.score}%` }} /></div>
                          <span className="text-sm font-medium">{rec.score}%</span>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
