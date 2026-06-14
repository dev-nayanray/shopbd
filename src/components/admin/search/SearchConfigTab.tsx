'use client';

import {
  Search, Save, Plus, Trash2, RefreshCw, Zap, SlidersHorizontal, Tag, Layers, ArrowUpDown, Settings, FileText,
} from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/select';
import { Separator } from '@/components/ui/separator';
import { Switch } from '@/components/ui/switch';

interface SearchConfigData {
  engineType: string;
  synonyms: string[][];
  stopWords: string[];
  facets: string[];
  ranking: { field: string; order: string }[];
  fuzzySearch: boolean;
  minQueryLength: number;
  maxResults: number;
  searchableFields: { field: string; weight: number }[];
  autoComplete: boolean;
  autoCompleteMinChars: number;
  indexStatus: string;
  lastIndexBuild: string | null;
}

export function SearchConfigTab() {
  const [config, setConfig] = useState<SearchConfigData>({
    engineType: 'basic', synonyms: [['mobile', 'phone', 'cellphone'], ['laptop', 'notebook']], stopWords: ['the', 'a', 'an', 'is', 'are'],
    facets: ['category', 'brand', 'price', 'rating'], ranking: [{ field: 'relevance', order: 'desc' }, { field: 'popularity', order: 'desc' }],
    fuzzySearch: true, minQueryLength: 2, maxResults: 50,
    searchableFields: [
      { field: 'title', weight: 10 }, { field: 'description', weight: 5 }, { field: 'category', weight: 3 }, { field: 'tags', weight: 2 },
    ],
    autoComplete: true, autoCompleteMinChars: 2, indexStatus: 'ready', lastIndexBuild: new Date().toISOString(),
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [newSynonym, setNewSynonym] = useState('');
  const [newStopWord, setNewStopWord] = useState('');
  const [newFacet, setNewFacet] = useState('');

  useEffect(() => { fetchConfig(); }, []);

  async function fetchConfig() {
    setLoading(true);
    try {
      const res = await fetch('/api/saas/search/config');
      if (res.ok) {
        const json = await res.json();
        const data = json.data || json;
        if (data.engineType || data.engine) setConfig({
          engineType: data.engineType || data.engine || 'basic',
          synonyms: Array.isArray(data.synonyms) ? data.synonyms.map((s: string | string[]) => Array.isArray(s) ? s : [s]) : config.synonyms,
          stopWords: data.stopWords || config.stopWords,
          facets: data.facets || config.facets,
          ranking: data.ranking || config.ranking,
          fuzzySearch: data.fuzzySearch ?? true,
          minQueryLength: data.minQueryLength || 2,
          maxResults: data.maxResults || 50,
          searchableFields: data.searchableFields || config.searchableFields,
          autoComplete: data.autoComplete ?? true,
          autoCompleteMinChars: data.autoCompleteMinChars || 2,
          indexStatus: data.indexStatus || 'ready',
          lastIndexBuild: data.lastIndexBuild || null,
        });
      }
    } catch { console.error('Failed to fetch search config'); }
    finally { setLoading(false); }
  }

  async function handleSave() {
    setSaving(true);
    try {
      const res = await fetch('/api/saas/search/config', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(config),
      });
      if (res.ok) { toast.success('Search config saved'); }
      else { toast.error('Failed to save'); }
    } catch { toast.error('Failed to save'); }
    finally { setSaving(false); }
  }

  async function handleRebuildIndex() {
    try {
      toast.success('Index rebuild started');
      setConfig({ ...config, indexStatus: 'building' });
      setTimeout(() => setConfig({ ...config, indexStatus: 'ready', lastIndexBuild: new Date().toISOString() }), 3000);
    } catch { toast.error('Failed to rebuild index'); }
  }

  function addSynonym() {
    if (!newSynonym.trim()) return;
    const words = newSynonym.split(',').map((w) => w.trim()).filter(Boolean);
    if (words.length >= 2) { setConfig({ ...config, synonyms: [...config.synonyms, words] }); setNewSynonym(''); }
    else { toast.error('Add at least 2 comma-separated words'); }
  }

  function removeSynonym(index: number) { setConfig({ ...config, synonyms: config.synonyms.filter((_, i) => i !== index) }); }
  function addStopWord() { if (!newStopWord.trim()) return; setConfig({ ...config, stopWords: [...config.stopWords, newStopWord.trim()] }); setNewStopWord(''); }
  function removeStopWord(index: number) { setConfig({ ...config, stopWords: config.stopWords.filter((_, i) => i !== index) }); }
  function addFacet() { if (!newFacet.trim()) return; setConfig({ ...config, facets: [...config.facets, newFacet.trim()] }); setNewFacet(''); }
  function removeFacet(index: number) { setConfig({ ...config, facets: config.facets.filter((_, i) => i !== index) }); }

  function updateFieldWeight(index: number, weight: number) {
    const fields = [...config.searchableFields];
    fields[index] = { ...fields[index], weight };
    setConfig({ ...config, searchableFields: fields });
  }

  if (loading) return <div className="space-y-4">{Array.from({ length: 4 }).map((_, i) => <div key={i} className="h-32 bg-muted animate-pulse rounded" />)}</div>;

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader><CardTitle className="text-base">Search Engine</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="space-y-2"><Label>Engine Type</Label>
              <Select value={config.engineType} onValueChange={(v) => setConfig({ ...config, engineType: v })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="basic">Basic (SQLite FTS)</SelectItem>
                  <SelectItem value="meilisearch">Meilisearch</SelectItem>
                  <SelectItem value="elasticsearch">Elasticsearch</SelectItem>
                  <SelectItem value="algolia">Algolia</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2"><Label>Min Query Length</Label><Input type="number" value={config.minQueryLength} onChange={(e) => setConfig({ ...config, minQueryLength: parseInt(e.target.value) || 2 })} /></div>
            <div className="space-y-2"><Label>Max Results</Label><Input type="number" value={config.maxResults} onChange={(e) => setConfig({ ...config, maxResults: parseInt(e.target.value) || 50 })} /></div>
          </div>
          <div className="flex items-center justify-between"><Label>Fuzzy Search</Label><Switch checked={config.fuzzySearch} onCheckedChange={(v) => setConfig({ ...config, fuzzySearch: v })} /></div>
          <div className="flex items-center justify-between"><Label>Auto-Complete</Label><Switch checked={config.autoComplete} onCheckedChange={(v) => setConfig({ ...config, autoComplete: v })} /></div>
          {config.autoComplete && (
            <div className="space-y-2"><Label>Auto-Complete Min Characters</Label><Input type="number" value={config.autoCompleteMinChars} onChange={(e) => setConfig({ ...config, autoCompleteMinChars: parseInt(e.target.value) || 2 })} className="w-40" /></div>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle className="text-base">Searchable Fields & Weighting</CardTitle><CardDescription>Configure field importance for search ranking</CardDescription></CardHeader>
        <CardContent className="space-y-3">
          {config.searchableFields.map((field, i) => (
            <div key={i} className="flex items-center gap-4 p-3 rounded-lg border">
              <span className="text-sm font-medium w-32 capitalize">{field.field}</span>
              <div className="flex-1">
                <input type="range" min={1} max={10} value={field.weight} onChange={(e) => updateFieldWeight(i, parseInt(e.target.value))} className="w-full accent-emerald-600" />
              </div>
              <Badge variant="outline" className="w-12 justify-center">{field.weight}</Badge>
            </div>
          ))}
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle className="text-base">Synonyms</CardTitle><CardDescription>Words that should return the same results</CardDescription></CardHeader>
        <CardContent className="space-y-3">
          <div className="flex gap-2"><Input value={newSynonym} onChange={(e) => setNewSynonym(e.target.value)} placeholder="mobile, phone, cellphone" onKeyDown={(e) => e.key === 'Enter' && addSynonym()} /><Button variant="outline" onClick={addSynonym}><Plus className="size-4" /></Button></div>
          <div className="space-y-2">
            {config.synonyms.map((syn, i) => (
              <div key={i} className="flex items-center gap-2 p-2 rounded-lg border">
                <Tag className="size-4 text-emerald-600" />
                <div className="flex-1 flex gap-1 flex-wrap">{syn.map((word, wi) => <Badge key={wi} variant="outline">{word}</Badge>)}</div>
                <Button variant="ghost" size="icon" className="size-7 text-red-500" onClick={() => removeSynonym(i)}><Trash2 className="size-3.5" /></Button>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle className="text-base">Stop Words</CardTitle><CardDescription>Words to exclude from search indexing</CardDescription></CardHeader>
        <CardContent className="space-y-3">
          <div className="flex gap-2"><Input value={newStopWord} onChange={(e) => setNewStopWord(e.target.value)} placeholder="Add stop word" onKeyDown={(e) => e.key === 'Enter' && addStopWord()} /><Button variant="outline" onClick={addStopWord}><Plus className="size-4" /></Button></div>
          <div className="flex flex-wrap gap-2">
            {config.stopWords.map((word, i) => (
              <Badge key={i} variant="outline" className="gap-1 pr-1">{word}<button onClick={() => removeStopWord(i)} className="ml-1 rounded-full hover:bg-muted p-0.5"><Trash2 className="size-3" /></button></Badge>
            ))}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle className="text-base">Faceted Search Settings</CardTitle><CardDescription>Filters available to users during search</CardDescription></CardHeader>
        <CardContent className="space-y-3">
          <div className="flex gap-2"><Input value={newFacet} onChange={(e) => setNewFacet(e.target.value)} placeholder="e.g. color, size" onKeyDown={(e) => e.key === 'Enter' && addFacet()} /><Button variant="outline" onClick={addFacet}><Plus className="size-4" /></Button></div>
          <div className="flex flex-wrap gap-2">
            {config.facets.map((facet, i) => (
              <Badge key={i} className="bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300 gap-1 pr-1">
                <Layers className="size-3" />{facet}<button onClick={() => removeFacet(i)} className="ml-1 rounded-full hover:bg-muted p-0.5"><Trash2 className="size-3" /></button>
              </Badge>
            ))}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle className="text-base">Ranking Rules</CardTitle></CardHeader>
        <CardContent>
          <div className="space-y-2">
            {config.ranking.map((rule, i) => (
              <div key={i} className="flex items-center gap-3 p-2 rounded-lg border">
                <ArrowUpDown className="size-4 text-muted-foreground" />
                <span className="font-medium text-sm flex-1">{rule.field}</span>
                <Badge variant="outline">{rule.order}</Badge>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle className="text-base">Index Management</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium">Index Status: <Badge className={config.indexStatus === 'ready' ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300' : 'bg-amber-100 text-amber-700'}>{config.indexStatus}</Badge></p>
              {config.lastIndexBuild && <p className="text-xs text-muted-foreground mt-1">Last built: {new Date(config.lastIndexBuild).toLocaleString()}</p>}
            </div>
            <Button variant="outline" onClick={handleRebuildIndex} disabled={config.indexStatus === 'building'}>
              <RefreshCw className={`size-4 mr-1 ${config.indexStatus === 'building' ? 'animate-spin' : ''}`} />
              {config.indexStatus === 'building' ? 'Building...' : 'Rebuild Index'}
            </Button>
          </div>
        </CardContent>
      </Card>

      <Button className="bg-emerald-600 hover:bg-emerald-700" onClick={handleSave} disabled={saving}>
        <Save className="size-4 mr-1" /> {saving ? 'Saving...' : 'Save Search Config'}
      </Button>
    </div>
  );
}
