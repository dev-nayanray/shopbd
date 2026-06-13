'use client';

import React, { useState } from 'react';
import {
  Sparkles,
  FileText,
  Search,
  Tags,
  MessageSquare,
  TrendingUp,
  Copy,
  Loader2,
  CheckCircle2,
  Wand2,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Separator } from '@/components/ui/separator';
import { toast } from 'sonner';

type AiTab = 'description' | 'seo' | 'tags' | 'analysis' | 'forecast';

export function AdminAiTools() {
  const [activeTab, setActiveTab] = useState<AiTab>('description');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<string>('');
  const [copied, setCopied] = useState(false);

  // Description form
  const [descForm, setDescForm] = useState({ productName: '', keywords: '', tone: 'professional', length: 'medium' });
  // SEO form
  const [seoForm, setSeoForm] = useState({ productName: '', description: '', targetKeywords: '' });
  // Tags form
  const [tagsForm, setTagsForm] = useState({ productName: '', description: '', category: '' });
  // Analysis form
  const [analysisForm, setAnalysisForm] = useState({ productId: '' });
  // Forecast form
  const [forecastForm, setForecastForm] = useState({ productId: '', months: '6' });

  function copyToClipboard(text: string) {
    navigator.clipboard.writeText(text);
    setCopied(true);
    toast.success('Copied to clipboard');
    setTimeout(() => setCopied(false), 2000);
  }

  async function handleGenerateDescription() {
    if (!descForm.productName) {
      toast.error('Product name is required');
      return;
    }
    setLoading(true);
    setResult('');
    try {
      const res = await fetch('/api/ai/product-description', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          productName: descForm.productName,
          keywords: descForm.keywords,
          tone: descForm.tone,
          length: descForm.length,
        }),
      });
      if (res.ok) {
        const json = await res.json();
        setResult(json.data?.description || json.description || json.data?.content || 'Generated successfully');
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

  async function handleGenerateSeo() {
    if (!seoForm.productName) {
      toast.error('Product name is required');
      return;
    }
    setLoading(true);
    setResult('');
    try {
      const res = await fetch('/api/ai/seo-meta', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          productName: seoForm.productName,
          description: seoForm.description,
          targetKeywords: seoForm.targetKeywords,
        }),
      });
      if (res.ok) {
        const json = await res.json();
        setResult(json.data?.meta || JSON.stringify(json.data || json, null, 2));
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

  async function handleGenerateTags() {
    if (!tagsForm.productName) {
      toast.error('Product name is required');
      return;
    }
    setLoading(true);
    setResult('');
    try {
      const res = await fetch('/api/ai/tags', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          productName: tagsForm.productName,
          description: tagsForm.description,
          category: tagsForm.category,
        }),
      });
      if (res.ok) {
        const json = await res.json();
        setResult(json.data?.tags || JSON.stringify(json.data || json, null, 2));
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

  async function handleAnalyzeReviews() {
    if (!analysisForm.productId) {
      toast.error('Product ID is required');
      return;
    }
    setLoading(true);
    setResult('');
    try {
      const res = await fetch('/api/ai/review-analysis', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ productId: analysisForm.productId }),
      });
      if (res.ok) {
        const json = await res.json();
        setResult(json.data?.analysis || JSON.stringify(json.data || json, null, 2));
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

  async function handleForecast() {
    if (!forecastForm.productId) {
      toast.error('Product ID is required');
      return;
    }
    setLoading(true);
    setResult('');
    try {
      const res = await fetch('/api/ai/sales-forecast', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          productId: forecastForm.productId,
          months: parseInt(forecastForm.months),
        }),
      });
      if (res.ok) {
        const json = await res.json();
        setResult(json.data?.forecast || JSON.stringify(json.data || json, null, 2));
        toast.success('Sales forecast generated');
      } else {
        toast.error('Failed to generate forecast');
      }
    } catch {
      toast.error('Failed to generate forecast');
    } finally {
      setLoading(false);
    }
  }

  const tabs = [
    { value: 'description' as AiTab, label: 'Description', icon: FileText },
    { value: 'seo' as AiTab, label: 'SEO Meta', icon: Search },
    { value: 'tags' as AiTab, label: 'Tags', icon: Tags },
    { value: 'analysis' as AiTab, label: 'Review Analysis', icon: MessageSquare },
    { value: 'forecast' as AiTab, label: 'Sales Forecast', icon: TrendingUp },
  ];

  return (
    <div className="p-4 lg:p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2">
          <Sparkles className="size-6 text-amber-500" />
          AI Tools
        </h1>
        <p className="text-muted-foreground">Leverage AI to enhance your store content and insights</p>
      </div>

      <Tabs value={activeTab} onValueChange={(v) => { setActiveTab(v as AiTab); setResult(''); }}>
        <TabsList>
          {tabs.map((tab) => (
            <TabsTrigger key={tab.value} value={tab.value} className="gap-1.5">
              <tab.icon className="size-3.5" />
              {tab.label}
            </TabsTrigger>
          ))}
        </TabsList>

        <div className="grid gap-6 lg:grid-cols-2 mt-4">
          {/* Input Panel */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                <Wand2 className="size-5 text-emerald-600" />
                {activeTab === 'description' && 'Generate Product Description'}
                {activeTab === 'seo' && 'Generate SEO Meta Tags'}
                {activeTab === 'tags' && 'Generate Product Tags'}
                {activeTab === 'analysis' && 'Analyze Product Reviews'}
                {activeTab === 'forecast' && 'Sales Forecast'}
              </CardTitle>
              <CardDescription>
                {activeTab === 'description' && 'Create compelling product descriptions using AI'}
                {activeTab === 'seo' && 'Generate optimized meta tags for search engines'}
                {activeTab === 'tags' && 'Generate relevant product tags and keywords'}
                {activeTab === 'analysis' && 'Analyze sentiment and patterns in reviews'}
                {activeTab === 'forecast' && 'Predict future sales based on historical data'}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {activeTab === 'description' && (
                <>
                  <div className="space-y-2">
                    <Label>Product Name *</Label>
                    <Input value={descForm.productName} onChange={(e) => setDescForm({ ...descForm, productName: e.target.value })} placeholder="e.g., Wireless Bluetooth Headphones" />
                  </div>
                  <div className="space-y-2">
                    <Label>Keywords</Label>
                    <Input value={descForm.keywords} onChange={(e) => setDescForm({ ...descForm, keywords: e.target.value })} placeholder="e.g., wireless, bluetooth, noise cancelling" />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-2">
                      <Label>Tone</Label>
                      <Select value={descForm.tone} onValueChange={(v) => setDescForm({ ...descForm, tone: v })}>
                        <SelectTrigger><SelectValue /></SelectTrigger>
                        <SelectContent>
                          <SelectItem value="professional">Professional</SelectItem>
                          <SelectItem value="casual">Casual</SelectItem>
                          <SelectItem value="enthusiastic">Enthusiastic</SelectItem>
                          <SelectItem value="technical">Technical</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label>Length</Label>
                      <Select value={descForm.length} onValueChange={(v) => setDescForm({ ...descForm, length: v })}>
                        <SelectTrigger><SelectValue /></SelectTrigger>
                        <SelectContent>
                          <SelectItem value="short">Short</SelectItem>
                          <SelectItem value="medium">Medium</SelectItem>
                          <SelectItem value="long">Long</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  <Button className="w-full bg-emerald-600 hover:bg-emerald-700" onClick={handleGenerateDescription} disabled={loading}>
                    {loading ? <><Loader2 className="mr-2 size-4 animate-spin" /> Generating...</> : <><Sparkles className="mr-2 size-4" /> Generate Description</>}
                  </Button>
                </>
              )}

              {activeTab === 'seo' && (
                <>
                  <div className="space-y-2">
                    <Label>Product Name *</Label>
                    <Input value={seoForm.productName} onChange={(e) => setSeoForm({ ...seoForm, productName: e.target.value })} placeholder="Product name" />
                  </div>
                  <div className="space-y-2">
                    <Label>Description</Label>
                    <Textarea value={seoForm.description} onChange={(e) => setSeoForm({ ...seoForm, description: e.target.value })} placeholder="Product description or key features" rows={3} />
                  </div>
                  <div className="space-y-2">
                    <Label>Target Keywords</Label>
                    <Input value={seoForm.targetKeywords} onChange={(e) => setSeoForm({ ...seoForm, targetKeywords: e.target.value })} placeholder="e.g., headphones, audio, wireless" />
                  </div>
                  <Button className="w-full bg-emerald-600 hover:bg-emerald-700" onClick={handleGenerateSeo} disabled={loading}>
                    {loading ? <><Loader2 className="mr-2 size-4 animate-spin" /> Generating...</> : <><Sparkles className="mr-2 size-4" /> Generate SEO Meta</>}
                  </Button>
                </>
              )}

              {activeTab === 'tags' && (
                <>
                  <div className="space-y-2">
                    <Label>Product Name *</Label>
                    <Input value={tagsForm.productName} onChange={(e) => setTagsForm({ ...tagsForm, productName: e.target.value })} placeholder="Product name" />
                  </div>
                  <div className="space-y-2">
                    <Label>Description</Label>
                    <Textarea value={tagsForm.description} onChange={(e) => setTagsForm({ ...tagsForm, description: e.target.value })} placeholder="Brief product description" rows={3} />
                  </div>
                  <div className="space-y-2">
                    <Label>Category</Label>
                    <Input value={tagsForm.category} onChange={(e) => setTagsForm({ ...tagsForm, category: e.target.value })} placeholder="e.g., Electronics, Fashion" />
                  </div>
                  <Button className="w-full bg-emerald-600 hover:bg-emerald-700" onClick={handleGenerateTags} disabled={loading}>
                    {loading ? <><Loader2 className="mr-2 size-4 animate-spin" /> Generating...</> : <><Sparkles className="mr-2 size-4" /> Generate Tags</>}
                  </Button>
                </>
              )}

              {activeTab === 'analysis' && (
                <>
                  <div className="space-y-2">
                    <Label>Product ID *</Label>
                    <Input value={analysisForm.productId} onChange={(e) => setAnalysisForm({ ...analysisForm, productId: e.target.value })} placeholder="Enter product ID" />
                  </div>
                  <div className="rounded-lg border border-amber-200 bg-amber-50 dark:bg-amber-950/20 dark:border-amber-900/30 p-3">
                    <p className="text-sm text-amber-800 dark:text-amber-400">
                      AI will analyze all reviews for the specified product and provide sentiment analysis, common themes, and actionable insights.
                    </p>
                  </div>
                  <Button className="w-full bg-emerald-600 hover:bg-emerald-700" onClick={handleAnalyzeReviews} disabled={loading}>
                    {loading ? <><Loader2 className="mr-2 size-4 animate-spin" /> Analyzing...</> : <><Sparkles className="mr-2 size-4" /> Analyze Reviews</>}
                  </Button>
                </>
              )}

              {activeTab === 'forecast' && (
                <>
                  <div className="space-y-2">
                    <Label>Product ID *</Label>
                    <Input value={forecastForm.productId} onChange={(e) => setForecastForm({ ...forecastForm, productId: e.target.value })} placeholder="Enter product ID" />
                  </div>
                  <div className="space-y-2">
                    <Label>Forecast Period</Label>
                    <Select value={forecastForm.months} onValueChange={(v) => setForecastForm({ ...forecastForm, months: v })}>
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="3">3 Months</SelectItem>
                        <SelectItem value="6">6 Months</SelectItem>
                        <SelectItem value="12">12 Months</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <Button className="w-full bg-emerald-600 hover:bg-emerald-700" onClick={handleForecast} disabled={loading}>
                    {loading ? <><Loader2 className="mr-2 size-4 animate-spin" /> Forecasting...</> : <><Sparkles className="mr-2 size-4" /> Generate Forecast</>}
                  </Button>
                </>
              )}
            </CardContent>
          </Card>

          {/* Result Panel */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="text-base flex items-center gap-2">
                  <CheckCircle2 className="size-5 text-emerald-600" />
                  Result
                </CardTitle>
                {result && (
                  <Button variant="outline" size="sm" onClick={() => copyToClipboard(result)}>
                    {copied ? <CheckCircle2 className="mr-1 size-3.5" /> : <Copy className="mr-1 size-3.5" />}
                    {copied ? 'Copied' : 'Copy'}
                  </Button>
                )}
              </div>
            </CardHeader>
            <CardContent>
              {loading ? (
                <div className="flex flex-col items-center justify-center py-12 space-y-3">
                  <Loader2 className="size-8 text-emerald-600 animate-spin" />
                  <p className="text-sm text-muted-foreground">AI is generating your content...</p>
                </div>
              ) : result ? (
                <div className="rounded-lg border bg-muted/50 p-4">
                  <pre className="whitespace-pre-wrap text-sm leading-relaxed font-sans">
                    {result}
                  </pre>
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center py-12 text-muted-foreground">
                  <Sparkles className="size-12 mb-3 opacity-20" />
                  <p className="font-medium">No results yet</p>
                  <p className="text-sm">Fill in the form and click generate to see AI results</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </Tabs>
    </div>
  );
}
