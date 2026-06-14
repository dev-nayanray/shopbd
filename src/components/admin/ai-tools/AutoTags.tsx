'use client';

import {
  Sparkles,
  Copy,
  Loader2,
  CheckCircle2,
  Wand2,
  Tags,
} from 'lucide-react';
import React, { useState } from 'react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import type { TagResult } from './types';

export function AutoTags() {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<TagResult | null>(null);
  const [copied, setCopied] = useState(false);
  const [form, setForm] = useState({
    productName: '',
    description: '',
    category: '',
  });
  const [bulkMode, setBulkMode] = useState(false);
  const [bulkInput, setBulkInput] = useState('');
  const [bulkResults, setBulkResults] = useState<{ name: string; tags: TagResult }[]>([]);

  function copyToClipboard(text: string) {
    navigator.clipboard.writeText(text);
    setCopied(true);
    toast.success('Copied to clipboard');
    setTimeout(() => setCopied(false), 2000);
  }

  async function handleGenerate() {
    if (!form.productName) {
      toast.error('Product name is required');
      return;
    }
    setLoading(true);
    setResult(null);
    try {
      const res = await fetch('/api/ai/tags', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          productName: form.productName,
          description: form.description,
          category: form.category,
        }),
      });
      if (res.ok) {
        const json = await res.json();
        const data: TagResult = json.data || { tags: [] };
        setResult(data);
        toast.success('Tags generated successfully');
      } else {
        toast.error('Failed to generate tags');
      }
    } catch {
      toast.error('Failed to generate tags');
    } finally {
      setLoading(false);
    }
  }

  async function handleBulkGenerate() {
    if (!bulkInput.trim()) {
      toast.error('Enter product names (one per line)');
      return;
    }
    setLoading(true);
    setBulkResults([]);
    const names = bulkInput.split('\n').map((n) => n.trim()).filter(Boolean);
    const results: { name: string; tags: TagResult }[] = [];

    for (const name of names.slice(0, 10)) {
      try {
        const res = await fetch('/api/ai/tags', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ productName: name, category: form.category }),
        });
        if (res.ok) {
          const json = await res.json();
          results.push({ name, tags: json.data || { tags: [] } });
        }
      } catch {
        // Skip failed items
      }
    }
    setBulkResults(results);
    toast.success(`Generated tags for ${results.length} products`);
    setLoading(false);
  }

  function getRelevanceColor(score: number): string {
    if (score >= 80) return 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/30 dark:text-emerald-400';
    if (score >= 60) return 'bg-amber-100 text-amber-800 dark:bg-amber-950/30 dark:text-amber-400';
    return 'bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-400';
  }

  return (
    <div className="space-y-4">
      {/* Mode Toggle */}
      <div className="flex gap-2">
        <Button
          variant={!bulkMode ? 'default' : 'outline'}
          size="sm"
          className={!bulkMode ? 'bg-emerald-600 hover:bg-emerald-700' : ''}
          onClick={() => setBulkMode(false)}
        >
          Single Product
        </Button>
        <Button
          variant={bulkMode ? 'default' : 'outline'}
          size="sm"
          className={bulkMode ? 'bg-emerald-600 hover:bg-emerald-700' : ''}
          onClick={() => setBulkMode(true)}
        >
          Bulk Generation
        </Button>
      </div>

      {!bulkMode ? (
        <div className="grid gap-6 lg:grid-cols-2">
          {/* Single Input */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                <Wand2 className="size-5 text-emerald-600" />
                Generate Tags
              </CardTitle>
              <CardDescription>AI-powered tag generation for products</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label>Product Name *</Label>
                <Input value={form.productName} onChange={(e) => setForm({ ...form, productName: e.target.value })} placeholder="e.g., Organic Face Cream" />
              </div>
              <div className="space-y-2">
                <Label>Description</Label>
                <Textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="Brief product description" rows={3} />
              </div>
              <div className="space-y-2">
                <Label>Category</Label>
                <Input value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} placeholder="e.g., Beauty, Electronics" />
              </div>
              <Button className="w-full bg-emerald-600 hover:bg-emerald-700" onClick={handleGenerate} disabled={loading}>
                {loading ? <><Loader2 className="mr-2 size-4 animate-spin" /> Generating...</> : <><Sparkles className="mr-2 size-4" /> Generate Tags</>}
              </Button>
            </CardContent>
          </Card>

          {/* Result */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="text-base flex items-center gap-2">
                  <Tags className="size-5 text-emerald-600" />
                  Suggested Tags
                </CardTitle>
                {result && (
                  <Button variant="outline" size="sm" onClick={() => copyToClipboard(result.tags.map((t) => t.tag).join(', '))}>
                    {copied ? <CheckCircle2 className="mr-1 size-3.5" /> : <Copy className="mr-1 size-3.5" />}
                    Copy All
                  </Button>
                )}
              </div>
            </CardHeader>
            <CardContent>
              {loading ? (
                <div className="flex flex-col items-center justify-center py-12 space-y-3">
                  <Loader2 className="size-8 text-emerald-600 animate-spin" />
                  <p className="text-sm text-muted-foreground">Generating tags...</p>
                </div>
              ) : result && result.tags.length > 0 ? (
                <div className="flex flex-wrap gap-2">
                  {result.tags.map((tag, i) => (
                    <div
                      key={i}
                      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-sm font-medium ${getRelevanceColor(tag.relevance)}`}
                    >
                      {tag.tag}
                      <span className="text-xs opacity-70">{tag.relevance}%</span>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center py-12 text-muted-foreground">
                  <Tags className="size-12 mb-3 opacity-20" />
                  <p className="font-medium">No tags yet</p>
                  <p className="text-sm">Fill in the form and click generate</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      ) : (
        /* Bulk Mode */
        <div className="grid gap-6 lg:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Bulk Tag Generation</CardTitle>
              <CardDescription>Enter product names (one per line, max 10)</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <Textarea
                value={bulkInput}
                onChange={(e) => setBulkInput(e.target.value)}
                placeholder={"Product 1\nProduct 2\nProduct 3"}
                rows={8}
              />
              <div className="space-y-2">
                <Label>Category (optional, applies to all)</Label>
                <Input value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} placeholder="e.g., Electronics" />
              </div>
              <Button className="w-full bg-emerald-600 hover:bg-emerald-700" onClick={handleBulkGenerate} disabled={loading}>
                {loading ? <><Loader2 className="mr-2 size-4 animate-spin" /> Generating...</> : <><Sparkles className="mr-2 size-4" /> Generate Tags for All</>}
              </Button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">Bulk Results</CardTitle>
            </CardHeader>
            <CardContent>
              {bulkResults.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground text-sm">No results yet</div>
              ) : (
                <div className="space-y-4 max-h-96 overflow-y-auto">
                  {bulkResults.map((item, i) => (
                    <div key={i} className="border rounded-lg p-3">
                      <p className="text-sm font-medium mb-2">{item.name}</p>
                      <div className="flex flex-wrap gap-1.5">
                        {item.tags.tags.map((tag, j) => (
                          <span key={j} className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium ${getRelevanceColor(tag.relevance)}`}>
                            {tag.tag} <span className="opacity-70">{tag.relevance}%</span>
                          </span>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
