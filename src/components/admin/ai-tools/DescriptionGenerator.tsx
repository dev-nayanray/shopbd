'use client';

import {
  Sparkles,
  Copy,
  Loader2,
  CheckCircle2,
  Wand2,
  FileText,
} from 'lucide-react';
import React, { useState } from 'react';
import { toast } from 'sonner';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import type { DescriptionResult } from './types';

interface HistoryItem {
  productName: string;
  tone: string;
  result: DescriptionResult;
  timestamp: Date;
}

export function DescriptionGenerator() {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<DescriptionResult | null>(null);
  const [copied, setCopied] = useState(false);
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [form, setForm] = useState({
    productName: '',
    category: '',
    features: '',
    tone: 'professional',
    length: 'medium',
  });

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
      const res = await fetch('/api/ai/product-description', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          productName: form.productName,
          category: form.category,
          features: form.features ? form.features.split(',').map((f) => f.trim()) : [],
          tone: form.tone,
          length: form.length,
        }),
      });
      if (res.ok) {
        const json = await res.json();
        const data: DescriptionResult = json.data || {
          description: json.description || json.data?.content || '',
          shortDescription: json.data?.shortDescription || '',
          keyPoints: json.data?.keyPoints || [],
        };
        setResult(data);
        setHistory((prev) => [{ productName: form.productName, tone: form.tone, result: data, timestamp: new Date() }, ...prev.slice(0, 9)]);
        toast.success('Description generated successfully');
      } else {
        toast.error('Failed to generate description');
      }
    } catch {
      toast.error('Failed to generate description');
    } finally {
      setLoading(false);
    }
  }

  const toneColors: Record<string, string> = {
    professional: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/30 dark:text-emerald-400',
    casual: 'bg-amber-100 text-amber-800 dark:bg-amber-950/30 dark:text-amber-400',
    luxury: 'bg-violet-100 text-violet-800 dark:bg-violet-950/30 dark:text-violet-400',
    minimal: 'bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-400',
  };

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      {/* Input Panel */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <Wand2 className="size-5 text-emerald-600" />
            Generate Product Description
          </CardTitle>
          <CardDescription>Create compelling product descriptions using AI</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label>Product Name *</Label>
            <Input value={form.productName} onChange={(e) => setForm({ ...form, productName: e.target.value })} placeholder="e.g., Wireless Bluetooth Headphones" />
          </div>
          <div className="space-y-2">
            <Label>Category</Label>
            <Input value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} placeholder="e.g., Electronics, Fashion" />
          </div>
          <div className="space-y-2">
            <Label>Key Features</Label>
            <Textarea value={form.features} onChange={(e) => setForm({ ...form, features: e.target.value })} placeholder="Comma-separated, e.g., noise cancelling, 30hr battery, lightweight" rows={3} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-2">
              <Label>Tone</Label>
              <Select value={form.tone} onValueChange={(v) => setForm({ ...form, tone: v })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="professional">Professional</SelectItem>
                  <SelectItem value="casual">Casual</SelectItem>
                  <SelectItem value="luxury">Luxury</SelectItem>
                  <SelectItem value="minimal">Minimal</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Length</Label>
              <Select value={form.length} onValueChange={(v) => setForm({ ...form, length: v })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="short">Short</SelectItem>
                  <SelectItem value="medium">Medium</SelectItem>
                  <SelectItem value="long">Long</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <Button className="w-full bg-emerald-600 hover:bg-emerald-700" onClick={handleGenerate} disabled={loading}>
            {loading ? <><Loader2 className="mr-2 size-4 animate-spin" /> Generating...</> : <><Sparkles className="mr-2 size-4" /> Generate Description</>}
          </Button>
        </CardContent>
      </Card>

      {/* Result Panel */}
      <div className="space-y-4">
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="text-base flex items-center gap-2">
                <CheckCircle2 className="size-5 text-emerald-600" />
                Result
              </CardTitle>
              {result && (
                <div className="flex gap-2">
                  <Badge variant="secondary" className={`text-xs ${toneColors[form.tone] || ''}`}>{form.tone}</Badge>
                  <Button variant="outline" size="sm" onClick={() => copyToClipboard(result.description)}>
                    {copied ? <CheckCircle2 className="mr-1 size-3.5" /> : <Copy className="mr-1 size-3.5" />}
                    {copied ? 'Copied' : 'Copy'}
                  </Button>
                </div>
              )}
            </div>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="flex flex-col items-center justify-center py-12 space-y-3">
                <Loader2 className="size-8 text-emerald-600 animate-spin" />
                <p className="text-sm text-muted-foreground">AI is generating your description...</p>
              </div>
            ) : result ? (
              <div className="space-y-4">
                {result.shortDescription && (
                  <div>
                    <Label className="text-xs text-muted-foreground">Short Description</Label>
                    <p className="text-sm mt-1 italic">{result.shortDescription}</p>
                  </div>
                )}
                <div>
                  <Label className="text-xs text-muted-foreground">Full Description</Label>
                  <div className="rounded-lg border bg-muted/50 p-4 mt-1">
                    <p className="whitespace-pre-wrap text-sm leading-relaxed">{result.description}</p>
                  </div>
                </div>
                {result.keyPoints && result.keyPoints.length > 0 && (
                  <div>
                    <Label className="text-xs text-muted-foreground">Key Points</Label>
                    <ul className="mt-1 space-y-1">
                      {result.keyPoints.map((point, i) => (
                        <li key={i} className="text-sm flex items-start gap-2">
                          <span className="text-emerald-600 mt-0.5">•</span>
                          {point}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center py-12 text-muted-foreground">
                <Sparkles className="size-12 mb-3 opacity-20" />
                <p className="font-medium">No results yet</p>
                <p className="text-sm">Fill in the form and click generate</p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* History */}
        {history.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle className="text-sm flex items-center gap-2">
                <FileText className="size-4 text-muted-foreground" />
                Recent Generations
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2 max-h-48 overflow-y-auto">
                {history.map((item, i) => (
                  <div
                    key={i}
                    className="flex items-center justify-between py-1.5 px-2 rounded hover:bg-muted/50 cursor-pointer"
                    onClick={() => setResult(item.result)}
                  >
                    <div className="flex items-center gap-2">
                      <Badge variant="secondary" className={`text-xs ${toneColors[item.tone] || ''}`}>{item.tone}</Badge>
                      <span className="text-sm truncate max-w-[200px]">{item.productName}</span>
                    </div>
                    <span className="text-xs text-muted-foreground">
                      {item.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
