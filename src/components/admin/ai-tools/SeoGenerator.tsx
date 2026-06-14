'use client';

import {
  Sparkles,
  Copy,
  Loader2,
  CheckCircle2,
  Wand2,
  Search,
} from 'lucide-react';
import React, { useState } from 'react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Progress } from '@/components/ui/progress';
import { Textarea } from '@/components/ui/textarea';
import type { SeoResult } from './types';

export function SeoGenerator() {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<SeoResult | null>(null);
  const [copied, setCopied] = useState(false);
  const [form, setForm] = useState({
    productName: '',
    description: '',
    url: '',
    targetKeywords: '',
  });

  function copyToClipboard(text: string) {
    navigator.clipboard.writeText(text);
    setCopied(true);
    toast.success('Copied to clipboard');
    setTimeout(() => setCopied(false), 2000);
  }

  async function handleGenerate() {
    if (!form.productName) {
      toast.error('Product/page title is required');
      return;
    }
    setLoading(true);
    setResult(null);
    try {
      const res = await fetch('/api/ai/seo-meta', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          productName: form.productName,
          description: form.description,
          targetKeywords: form.targetKeywords,
        }),
      });
      if (res.ok) {
        const json = await res.json();
        const data: SeoResult = json.data || {
          metaTitle: json.data?.metaTitle || '',
          metaDescription: json.data?.metaDescription || '',
          keywords: json.data?.keywords || [],
          seoScore: json.data?.seoScore || 0,
        };
        setResult(data);
        toast.success('SEO meta generated successfully');
      } else {
        toast.error('Failed to generate SEO meta');
      }
    } catch {
      toast.error('Failed to generate SEO meta');
    } finally {
      setLoading(false);
    }
  }

  function getScoreColor(score: number): string {
    if (score >= 80) return 'text-emerald-600';
    if (score >= 60) return 'text-amber-600';
    return 'text-red-600';
  }

  function getScoreLabel(score: number): string {
    if (score >= 80) return 'Excellent';
    if (score >= 60) return 'Good';
    if (score >= 40) return 'Fair';
    return 'Needs Improvement';
  }

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      {/* Input Panel */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <Wand2 className="size-5 text-emerald-600" />
            Generate SEO Meta Tags
          </CardTitle>
          <CardDescription>Create optimized meta tags for search engines</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label>Product/Page Title *</Label>
            <Input value={form.productName} onChange={(e) => setForm({ ...form, productName: e.target.value })} placeholder="e.g., Wireless Bluetooth Headphones" />
          </div>
          <div className="space-y-2">
            <Label>Description</Label>
            <Textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="Brief description or key features" rows={3} />
          </div>
          <div className="space-y-2">
            <Label>Page URL</Label>
            <Input value={form.url} onChange={(e) => setForm({ ...form, url: e.target.value })} placeholder="https://shopbd.com/products/..." />
          </div>
          <div className="space-y-2">
            <Label>Target Keywords</Label>
            <Input value={form.targetKeywords} onChange={(e) => setForm({ ...form, targetKeywords: e.target.value })} placeholder="e.g., headphones, bluetooth, wireless" />
          </div>
          <Button className="w-full bg-emerald-600 hover:bg-emerald-700" onClick={handleGenerate} disabled={loading}>
            {loading ? <><Loader2 className="mr-2 size-4 animate-spin" /> Generating...</> : <><Sparkles className="mr-2 size-4" /> Generate SEO Meta</>}
          </Button>
        </CardContent>
      </Card>

      {/* Result Panel */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="text-base flex items-center gap-2">
              <Search className="size-5 text-emerald-600" />
              SEO Result
            </CardTitle>
            {result && (
              <Button variant="outline" size="sm" onClick={() => copyToClipboard(`Title: ${result.metaTitle}\nDescription: ${result.metaDescription}\nKeywords: ${result.keywords.join(', ')}`)}>
                {copied ? <CheckCircle2 className="mr-1 size-3.5" /> : <Copy className="mr-1 size-3.5" />}
                {copied ? 'Copied' : 'Copy All'}
              </Button>
            )}
          </div>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex flex-col items-center justify-center py-12 space-y-3">
              <Loader2 className="size-8 text-emerald-600 animate-spin" />
              <p className="text-sm text-muted-foreground">Generating SEO meta tags...</p>
            </div>
          ) : result ? (
            <div className="space-y-4">
              {/* SEO Score */}
              <div className="rounded-lg border p-4">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium">SEO Score</span>
                  <span className={`text-lg font-bold ${getScoreColor(result.seoScore)}`}>{result.seoScore}/100</span>
                </div>
                <Progress value={result.seoScore} className="h-2" />
                <p className={`text-xs mt-1 ${getScoreColor(result.seoScore)}`}>{getScoreLabel(result.seoScore)}</p>
              </div>

              {/* Meta Title */}
              <div>
                <Label className="text-xs text-muted-foreground">Meta Title ({result.metaTitle.length}/60)</Label>
                <div className="rounded-lg border bg-muted/50 p-3 mt-1 flex items-center justify-between">
                  <p className="text-sm font-medium">{result.metaTitle}</p>
                  <Button variant="ghost" size="icon" className="size-6" onClick={() => copyToClipboard(result.metaTitle)}>
                    <Copy className="size-3" />
                  </Button>
                </div>
              </div>

              {/* Meta Description */}
              <div>
                <Label className="text-xs text-muted-foreground">Meta Description ({result.metaDescription.length}/160)</Label>
                <div className="rounded-lg border bg-muted/50 p-3 mt-1 flex items-start justify-between gap-2">
                  <p className="text-sm">{result.metaDescription}</p>
                  <Button variant="ghost" size="icon" className="size-6 shrink-0" onClick={() => copyToClipboard(result.metaDescription)}>
                    <Copy className="size-3" />
                  </Button>
                </div>
              </div>

              {/* Keywords */}
              {result.keywords && result.keywords.length > 0 && (
                <div>
                  <Label className="text-xs text-muted-foreground">Suggested Keywords</Label>
                  <div className="flex flex-wrap gap-1.5 mt-1">
                    {result.keywords.map((kw, i) => (
                      <span
                        key={i}
                        className="inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-medium bg-emerald-50 text-emerald-700 dark:bg-emerald-950/30 dark:text-emerald-400"
                      >
                        {kw}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-12 text-muted-foreground">
              <Search className="size-12 mb-3 opacity-20" />
              <p className="font-medium">No results yet</p>
              <p className="text-sm">Fill in the form and click generate</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
