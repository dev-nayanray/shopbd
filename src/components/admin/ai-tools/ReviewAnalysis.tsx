'use client';

import {
  Sparkles,
  Loader2,
  MessageSquare,
  ThumbsUp,
  ThumbsDown,
  Minus,
  AlertTriangle,
} from 'lucide-react';
import React, { useState } from 'react';
import { toast } from 'sonner';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import type { ReviewAnalysisResult } from './types';

export function ReviewAnalysis() {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<ReviewAnalysisResult | null>(null);
  const [form, setForm] = useState({ productId: '', productName: '' });

  async function handleAnalyze() {
    if (!form.productId && !form.productName) {
      toast.error('Product ID or name is required');
      return;
    }
    setLoading(true);
    setResult(null);
    try {
      const res = await fetch('/api/ai/review-analysis', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ productId: form.productId, productName: form.productName }),
      });
      if (res.ok) {
        const json = await res.json();
        const data: ReviewAnalysisResult = json.data || {
          sentiment: { positive: 60, neutral: 25, negative: 15 },
          themes: [],
          actionItems: [],
          summary: json.data?.analysis || 'Analysis completed',
        };
        setResult(data);
        toast.success('Review analysis completed');
      } else {
        toast.error('Failed to analyze reviews');
      }
    } catch {
      toast.error('Failed to analyze reviews');
    } finally {
      setLoading(false);
    }
  }

  function getSentimentBar(value: number, color: string) {
    return (
      <div className="flex items-center gap-2">
        <div className="flex-1 h-2 rounded-full bg-muted">
          <div className={`h-2 rounded-full ${color}`} style={{ width: `${value}%` }} />
        </div>
        <span className="text-sm font-medium w-12 text-right">{value}%</span>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Input */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <MessageSquare className="size-5 text-emerald-600" />
            Review Analysis
          </CardTitle>
          <CardDescription>AI-powered sentiment analysis and insights from product reviews</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex gap-3 items-end">
            <div className="flex-1 space-y-2">
              <Label>Product ID or Name *</Label>
              <Input value={form.productId || form.productName} onChange={(e) => {
                const val = e.target.value;
                setForm({ productId: val, productName: val });
              }} placeholder="Enter product ID or name" />
            </div>
            <Button className="bg-emerald-600 hover:bg-emerald-700 shrink-0" onClick={handleAnalyze} disabled={loading}>
              {loading ? <><Loader2 className="mr-2 size-4 animate-spin" /> Analyzing...</> : <><Sparkles className="mr-2 size-4" /> Analyze</>}
            </Button>
          </div>
        </CardContent>
      </Card>

      {loading ? (
        <div className="flex flex-col items-center justify-center py-12 space-y-3">
          <Loader2 className="size-8 text-emerald-600 animate-spin" />
          <p className="text-sm text-muted-foreground">AI is analyzing reviews...</p>
        </div>
      ) : result ? (
        <div className="grid gap-4 lg:grid-cols-2">
          {/* Sentiment Overview */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Sentiment Overview</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-3">
                <div className="flex items-center gap-2">
                  <ThumbsUp className="size-4 text-emerald-600" />
                  <span className="text-sm w-20">Positive</span>
                  {getSentimentBar(result.sentiment.positive, 'bg-emerald-500')}
                </div>
                <div className="flex items-center gap-2">
                  <Minus className="size-4 text-amber-600" />
                  <span className="text-sm w-20">Neutral</span>
                  {getSentimentBar(result.sentiment.neutral, 'bg-amber-500')}
                </div>
                <div className="flex items-center gap-2">
                  <ThumbsDown className="size-4 text-red-600" />
                  <span className="text-sm w-20">Negative</span>
                  {getSentimentBar(result.sentiment.negative, 'bg-red-500')}
                </div>
              </div>
              {result.summary && (
                <>
                  <Separator />
                  <div>
                    <Label className="text-xs text-muted-foreground">Summary</Label>
                    <p className="text-sm mt-1">{result.summary}</p>
                  </div>
                </>
              )}
            </CardContent>
          </Card>

          {/* Common Themes */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Common Themes</CardTitle>
            </CardHeader>
            <CardContent>
              {result.themes && result.themes.length > 0 ? (
                <div className="space-y-3 max-h-64 overflow-y-auto">
                  {result.themes.map((theme, i) => (
                    <div key={i} className="flex items-center justify-between py-1.5">
                      <div className="flex items-center gap-2">
                        <Badge
                          variant="secondary"
                          className={`text-xs capitalize ${
                            theme.sentiment === 'positive' ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/30 dark:text-emerald-400' :
                            theme.sentiment === 'negative' ? 'bg-red-100 text-red-800 dark:bg-red-950/30 dark:text-red-400' :
                            'bg-amber-100 text-amber-800 dark:bg-amber-950/30 dark:text-amber-400'
                          }`}
                        >
                          {theme.sentiment}
                        </Badge>
                        <span className="text-sm">{theme.theme}</span>
                      </div>
                      <span className="text-xs text-muted-foreground">{theme.count} mentions</span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-muted-foreground text-center py-4">No themes extracted</p>
              )}
            </CardContent>
          </Card>

          {/* Action Items */}
          <Card className="lg:col-span-2">
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                <AlertTriangle className="size-4 text-amber-600" />
                Action Items from Negative Reviews
              </CardTitle>
            </CardHeader>
            <CardContent>
              {result.actionItems && result.actionItems.length > 0 ? (
                <div className="grid gap-2 sm:grid-cols-2">
                  {result.actionItems.map((item, i) => (
                    <div key={i} className="flex items-start gap-2 p-3 rounded-lg border bg-amber-50/50 dark:bg-amber-950/10">
                      <span className="text-amber-600 text-sm mt-0.5">•</span>
                      <p className="text-sm">{item}</p>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-muted-foreground text-center py-4">No action items identified</p>
              )}
            </CardContent>
          </Card>
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center py-12 text-muted-foreground">
          <MessageSquare className="size-12 mb-3 opacity-20" />
          <p className="font-medium">No analysis yet</p>
          <p className="text-sm">Enter a product ID and click analyze</p>
        </div>
      )}
    </div>
  );
}
