'use client';

import { Database, Plus, Play, RefreshCw } from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Skeleton } from '@/components/ui/skeleton';
import { Textarea } from '@/components/ui/textarea';
import type { WarehouseQuery } from './types';

export function Warehouse() {
  const [queries, setQueries] = useState<WarehouseQuery[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [sqlEditor, setSqlEditor] = useState('SELECT * FROM Product LIMIT 10');
  const [queryResult, setQueryResult] = useState<string[][] | null>(null);
  const [running, setRunning] = useState(false);

  const fetchQueries = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/data-lake/queries');
      const data = await res.json();
      setQueries(data.queries || data.data || []);
    } catch { toast.error('Failed to fetch queries'); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchQueries(); }, []);

  const handleCreate = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    try {
      const res = await fetch('/api/data-lake/queries', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: form.get('name'), description: form.get('description') || undefined,
          sql: form.get('sql'), schedule: form.get('schedule') || undefined,
        }),
      });
      if (res.ok) { toast.success('Query created'); setShowCreateDialog(false); fetchQueries(); }
      else toast.error('Failed to create query');
    } catch { toast.error('Failed to create query'); }
  };

  const handleRunQuery = () => {
    setRunning(true);
    setQueryResult(null);
    // Simulate query execution
    setTimeout(() => {
      setQueryResult([
        ['ID', 'Name', 'Price', 'Stock'],
        ['clx1abc', 'Organic Honey', '850', '45'],
        ['clx2def', 'Basmoti Rice', '320', '120'],
        ['clx3ghi', 'Green Tea', '250', '78'],
      ]);
      setRunning(false);
      toast.success('Query executed');
    }, 1500);
  };

  const getStatusBadge = (status: string) => {
    const variants: Record<string, 'default' | 'secondary' | 'destructive' | 'outline'> = {
      active: 'default', paused: 'secondary', error: 'destructive',
    };
    return <Badge variant={variants[status] || 'outline'}>{status}</Badge>;
  };

  return (
    <div className="space-y-4">
      {/* SQL Editor */}
      <Card>
        <CardHeader className="pb-3"><CardTitle className="text-base flex items-center gap-2"><Database className="size-4" />SQL Query Editor</CardTitle></CardHeader>
        <CardContent className="space-y-3">
          <Textarea value={sqlEditor} onChange={e => setSqlEditor(e.target.value)} rows={6} className="font-mono text-sm" placeholder="SELECT * FROM ..." />
          <div className="flex gap-2">
            <Button size="sm" onClick={handleRunQuery} disabled={running}>
              {running ? <RefreshCw className="mr-1 size-3.5 animate-spin" /> : <Play className="mr-1 size-3.5" />}
              {running ? 'Running...' : 'Run Query'}
            </Button>
          </div>
          {queryResult && queryResult.length > 0 && (
            <div className="border rounded-lg overflow-x-auto">
              <table className="w-full text-sm">
                <thead><tr className="bg-muted">{queryResult[0].map((h, i) => <th key={i} className="px-3 py-2 text-left font-medium">{h}</th>)}</tr></thead>
                <tbody>{queryResult.slice(1).map((row, ri) => <tr key={ri} className="border-t">{row.map((cell, ci) => <td key={ci} className="px-3 py-2">{cell}</td>)}</tr>)}</tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Saved Queries */}
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold">Saved Queries</h3>
        <Dialog open={showCreateDialog} onOpenChange={setShowCreateDialog}>
          <DialogTrigger asChild><Button size="sm"><Plus className="mr-1 size-3.5" />New Query</Button></DialogTrigger>
          <DialogContent>
            <DialogHeader><DialogTitle>Create Query</DialogTitle></DialogHeader>
            <form onSubmit={handleCreate} className="space-y-4">
              <div><Label>Query Name *</Label><Input name="name" placeholder="e.g. Daily Revenue Report" required /></div>
              <div><Label>Description</Label><Textarea name="description" placeholder="Describe this query" rows={2} /></div>
              <div><Label>SQL *</Label><Textarea name="sql" placeholder="SELECT * FROM ..." rows={6} required className="font-mono text-sm" /></div>
              <div><Label>Schedule (Cron)</Label><Input name="schedule" placeholder="e.g. 0 0 * * *" /></div>
              <Button type="submit" className="w-full">Create Query</Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid gap-4">
        {loading ? <div className="space-y-2">{Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-28 w-full" />)}</div>
        : queries.length === 0 ? <Card><CardContent className="p-8 text-center text-muted-foreground"><Database className="mx-auto mb-2 size-8 opacity-50" /><p>No saved queries</p></CardContent></Card>
        : queries.map(query => (
          <Card key={query.id}>
            <CardContent className="p-4">
              <div className="flex items-start justify-between">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1"><h4 className="font-semibold">{query.name}</h4>{getStatusBadge(query.status)}</div>
                  {query.description && <p className="text-sm text-muted-foreground mb-2">{query.description}</p>}
                  <code className="text-xs bg-muted p-1.5 rounded block truncate max-w-lg">{query.sql}</code>
                  <div className="flex gap-4 mt-2 text-xs text-muted-foreground">
                    {query.schedule && <span>Schedule: {query.schedule}</span>}
                    {query.lastRunAt && <span>Last run: {new Date(query.lastRunAt).toLocaleString()}</span>}
                  </div>
                </div>
                <Button variant="outline" size="sm" className="ml-2 shrink-0"><Play className="mr-1 size-3" />Run</Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
