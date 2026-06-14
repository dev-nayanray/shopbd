'use client';

import { Settings, Trash2, RefreshCw, CheckCircle2, Package } from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Skeleton } from '@/components/ui/skeleton';
import { Switch } from '@/components/ui/switch';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';

interface InstalledExt {
  id: string; extensionId: string; name: string; version: string;
  isActive: boolean; installedAt: string; config: Record<string, string> | null;
}

export function Installed() {
  const [items, setItems] = useState<InstalledExt[]>([]);
  const [loading, setLoading] = useState(true);
  const [configOpen, setConfigOpen] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      try {
        const res = await fetch('/api/plugins/installed');
        if (res.ok) { const d = await res.json(); setItems(d.installations || d.data || []); }
      } catch { /* silent */ }
      if (items.length === 0) setItems(MOCK_INSTALLED);
      setLoading(false);
    })();
  }, []);

  async function toggleActive(id: string, active: boolean) {
    setItems(prev => prev.map(i => i.id === id ? { ...i, isActive: active } : i));
    try {
      await fetch(`/api/plugins/installed/${id}`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ isActive: active }) });
      toast.success(active ? 'Extension enabled' : 'Extension disabled');
    } catch { toast.error('Failed to update'); }
  }

  async function uninstall(id: string) {
    try {
      const res = await fetch(`/api/plugins/installed/${id}`, { method: 'DELETE' });
      if (res.ok) { toast.success('Extension uninstalled'); setItems(prev => prev.filter(i => i.id !== id)); }
      else toast.error('Uninstall failed');
    } catch { toast.error('Uninstall failed'); }
  }

  if (loading) return <div className="space-y-3">{Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-16 w-full" />)}</div>;

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader><CardTitle className="text-base">Installed Extensions</CardTitle></CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader><TableRow><TableHead>Extension</TableHead><TableHead>Version</TableHead><TableHead>Status</TableHead><TableHead>Installed</TableHead><TableHead>Actions</TableHead></TableRow></TableHeader>
            <TableBody>
              {items.map(item => (
                <TableRow key={item.id}>
                  <TableCell className="font-medium flex items-center gap-2"><Package className="size-4 text-emerald-500" />{item.name}</TableCell>
                  <TableCell><Badge variant="outline">v{item.version}</Badge></TableCell>
                  <TableCell><Switch checked={item.isActive} onCheckedChange={v => toggleActive(item.id, v)} /></TableCell>
                  <TableCell className="text-sm text-muted-foreground">{item.installedAt}</TableCell>
                  <TableCell>
                    <div className="flex items-center gap-1">
                      <Button size="sm" variant="outline" onClick={() => setConfigOpen(item.id)}><Settings className="size-3" /></Button>
                      <Button size="sm" variant="outline"><RefreshCw className="size-3" /></Button>
                      <Button size="sm" variant="outline" className="text-red-600" onClick={() => uninstall(item.id)}><Trash2 className="size-3" /></Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
      <Dialog open={!!configOpen} onOpenChange={() => setConfigOpen(null)}>
        <DialogContent><DialogHeader><DialogTitle>Configure Extension</DialogTitle></DialogHeader>
          <div className="space-y-4">
            <div><Label>API Key</Label><Input placeholder="Enter API key..." /></div>
            <div><Label>Webhook URL</Label><Input placeholder="https://..." /></div>
            <div className="flex items-center gap-2"><Label>Debug Mode</Label><Switch /></div>
            <Button className="w-full bg-emerald-600 hover:bg-emerald-700" onClick={() => setConfigOpen(null)}>Save Configuration</Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

const MOCK_INSTALLED: InstalledExt[] = [
  { id: '1', extensionId: 'ext-1', name: 'bKash Pay', version: '2.1.0', isActive: true, installedAt: '2025-01-05', config: null },
  { id: '2', extensionId: 'ext-2', name: 'Pathao Shipping', version: '1.5.0', isActive: true, installedAt: '2025-01-08', config: null },
  { id: '3', extensionId: 'ext-4', name: 'Analytics Dashboard', version: '1.2.0', isActive: false, installedAt: '2025-01-12', config: null },
  { id: '4', extensionId: 'ext-5', name: 'SSLCommerz Pay', version: '1.8.0', isActive: true, installedAt: '2024-12-20', config: null },
];

export default Installed;
