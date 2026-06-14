'use client';

import {
  Puzzle,
  Download,
  Settings,
  Power,
  PowerOff,
  ArrowUpCircle,
  MoreHorizontal,
} from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import {
  Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle,
} from '@/components/ui/dialog';
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from '@/components/ui/table';
import { Textarea } from '@/components/ui/textarea';
import type { InstalledPlugin } from './types';

export function InstalledTab() {
  const [installed, setInstalled] = useState<InstalledPlugin[]>([]);
  const [loading, setLoading] = useState(true);
  const [configOpen, setConfigOpen] = useState(false);
  const [selectedPlugin, setSelectedPlugin] = useState<InstalledPlugin | null>(null);
  const [configJson, setConfigJson] = useState('');

  useEffect(() => { fetchInstalled(); }, []);

  async function fetchInstalled() {
    setLoading(true);
    try {
      const res = await fetch('/api/saas/tenant-plugins');
      if (res.ok) {
        const json = await res.json();
        setInstalled((json.data || []).map((p: Record<string, unknown>) => ({
          ...p,
          updateAvailable: p.updateAvailable ?? false,
          latestVersion: p.latestVersion || p.version,
        })));
      }
    } catch { console.error('Failed to fetch installed plugins'); }
    finally { setLoading(false); }
  }

  async function handleToggle(id: string, isEnabled: boolean) {
    try {
      const res = await fetch(`/api/saas/tenant-plugins/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isEnabled: !isEnabled }),
      });
      if (res.ok) { toast.success(isEnabled ? 'Plugin disabled' : 'Plugin enabled'); fetchInstalled(); }
    } catch { toast.error('Failed to update'); }
  }

  async function handleUninstall(id: string) {
    try {
      const res = await fetch(`/api/saas/tenant-plugins/${id}`, { method: 'DELETE' });
      if (res.ok) { toast.success('Plugin uninstalled'); fetchInstalled(); }
    } catch { toast.error('Failed to uninstall'); }
  }

  function openConfig(plugin: InstalledPlugin) {
    setSelectedPlugin(plugin);
    setConfigJson(JSON.stringify(plugin.config || {}, null, 2));
    setConfigOpen(true);
  }

  async function saveConfig() {
    if (!selectedPlugin) return;
    try {
      const parsed = JSON.parse(configJson);
      const res = await fetch(`/api/saas/tenant-plugins/${selectedPlugin.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ config: parsed }),
      });
      if (res.ok) { toast.success('Configuration saved'); setConfigOpen(false); fetchInstalled(); }
      else { toast.error('Invalid configuration'); }
    } catch { toast.error('Invalid JSON format'); }
  }

  async function handleUpdate(plugin: InstalledPlugin) {
    toast.success(`${plugin.name} updating to v${plugin.latestVersion}...`);
  }

  return (
    <div className="space-y-4">
      <Card>
        <CardContent className="p-0">
          {loading ? (
            <div className="p-6 space-y-3">{Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} className="h-12 w-full" />)}</div>
          ) : installed.length === 0 ? (
            <div className="p-12 text-center text-muted-foreground">No plugins installed yet</div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow><TableHead>Plugin</TableHead><TableHead>Version</TableHead><TableHead>Status</TableHead><TableHead>Update</TableHead><TableHead>Installed</TableHead><TableHead className="w-[120px]" /></TableRow>
                </TableHeader>
                <TableBody>
                  {installed.map((p) => (
                    <TableRow key={p.id}>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <div className="size-8 rounded bg-emerald-100 dark:bg-emerald-950 flex items-center justify-center"><Puzzle className="size-4 text-emerald-600" /></div>
                          <div><div className="font-medium text-sm">{p.name}</div><div className="text-xs text-muted-foreground">{p.plugin?.author || 'Unknown'}</div></div>
                        </div>
                      </TableCell>
                      <TableCell className="text-sm">v{p.version}</TableCell>
                      <TableCell><Badge className={p.isEnabled ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300' : 'bg-gray-100 text-gray-700'}>{p.isEnabled ? 'Active' : 'Inactive'}</Badge></TableCell>
                      <TableCell>
                        {p.updateAvailable ? (
                          <div className="flex items-center gap-1">
                            <ArrowUpCircle className="size-4 text-amber-500" />
                            <span className="text-xs text-amber-600 font-medium">v{p.latestVersion}</span>
                          </div>
                        ) : (
                          <span className="text-xs text-muted-foreground">Up to date</span>
                        )}
                      </TableCell>
                      <TableCell className="text-sm text-muted-foreground">{new Date(p.installedAt).toLocaleDateString()}</TableCell>
                      <TableCell>
                        <div className="flex gap-1">
                          <Button variant="ghost" size="icon" className="size-8" onClick={() => handleToggle(p.id, p.isEnabled)}>
                            {p.isEnabled ? <PowerOff className="size-4 text-amber-500" /> : <Power className="size-4 text-emerald-500" />}
                          </Button>
                          <Button variant="ghost" size="icon" className="size-8" onClick={() => openConfig(p)}><Settings className="size-4" /></Button>
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild><Button variant="ghost" size="icon" className="size-8"><MoreHorizontal className="size-4" /></Button></DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              {p.updateAvailable && (
                                <DropdownMenuItem className="cursor-pointer" onClick={() => handleUpdate(p)}>
                                  <ArrowUpCircle className="size-4 mr-2 text-amber-500" /> Update
                                </DropdownMenuItem>
                              )}
                              <DropdownMenuItem className="cursor-pointer text-red-600" onClick={() => handleUninstall(p.id)}>
                                <Download className="size-4 mr-2 rotate-180" /> Uninstall
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      <Dialog open={configOpen} onOpenChange={setConfigOpen}>
        <DialogContent className="sm:max-w-[550px]">
          <DialogHeader><DialogTitle>Plugin Configuration</DialogTitle><DialogDescription>{selectedPlugin?.name}</DialogDescription></DialogHeader>
          <div className="space-y-4 py-4">
            <Textarea value={configJson} onChange={(e) => setConfigJson(e.target.value)} className="font-mono text-sm min-h-[250px]" />
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setConfigOpen(false)}>Cancel</Button>
            <Button className="bg-emerald-600 hover:bg-emerald-700" onClick={saveConfig}>Save Config</Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
