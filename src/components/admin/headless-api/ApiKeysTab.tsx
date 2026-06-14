'use client';

import {
  Key,
  Plus,
  Copy,
  Trash2,
  RotateCw,
  RefreshCw,
  Eye,
  EyeOff,
  AlertCircle,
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
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import { Switch } from '@/components/ui/switch';
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from '@/components/ui/table';
import { timeAgo } from '@/lib/utils-ecommerce';
import type { ApiKeyItem } from './types';

const typeColor: Record<string, string> = {
  public: 'bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-300',
  secret: 'bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-300',
  admin: 'bg-purple-100 text-purple-700 dark:bg-purple-950 dark:text-purple-300',
};

export function ApiKeysTab() {
  const [keys, setKeys] = useState<ApiKeyItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [createOpen, setCreateOpen] = useState(false);
  const [newKeyResult, setNewKeyResult] = useState<string | null>(null);
  const [showKey, setShowKey] = useState(false);
  const [form, setForm] = useState({ name: '', type: 'public', permissions: 'read', expiry: 'never' });

  useEffect(() => { fetchKeys(); }, []);

  async function fetchKeys() {
    setLoading(true);
    try {
      const res = await fetch('/api/saas/api-keys');
      if (res.ok) { const json = await res.json(); setKeys(json.data || []); }
    } catch { console.error('Failed to fetch API keys'); }
    finally { setLoading(false); }
  }

  async function handleCreate() {
    if (!form.name) { toast.error('Name is required'); return; }
    try {
      const res = await fetch('/api/saas/api-keys', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: form.name,
          type: form.type,
          permissions: form.permissions.split(',').map((p) => p.trim()),
          expiresAt: form.expiry === 'never' ? null : form.expiry === '30d' ? new Date(Date.now() + 30 * 86400000).toISOString() : form.expiry === '90d' ? new Date(Date.now() + 90 * 86400000).toISOString() : null,
        }),
      });
      if (res.ok) {
        const json = await res.json();
        setNewKeyResult(json.data?.key || json.key || '');
        setShowKey(true);
        setCreateOpen(false);
        fetchKeys();
        toast.success('API key generated');
      } else { const j = await res.json(); toast.error(j.error || 'Failed'); }
    } catch { toast.error('Failed to generate key'); }
  }

  async function handleRevoke(id: string) {
    try {
      const res = await fetch(`/api/saas/api-keys/${id}`, { method: 'DELETE' });
      if (res.ok) { toast.success('API key revoked'); fetchKeys(); }
    } catch { toast.error('Failed to revoke'); }
  }

  async function handleRotate(id: string) {
    try {
      const res = await fetch(`/api/saas/api-keys/${id}/rotate`, { method: 'POST' });
      if (res.ok) {
        const json = await res.json();
        setNewKeyResult(json.data?.key || json.key || '');
        setShowKey(true);
        fetchKeys();
        toast.success('API key rotated');
      }
    } catch { toast.error('Failed to rotate'); }
  }

  function copyKey(key: string) {
    navigator.clipboard.writeText(key);
    toast.success('Key copied to clipboard');
  }

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <Button onClick={() => { setForm({ name: '', type: 'public', permissions: 'read', expiry: 'never' }); setCreateOpen(true); }} className="bg-emerald-600 hover:bg-emerald-700"><Plus className="size-4 mr-1" /> Generate Key</Button>
      </div>

      {newKeyResult && (
        <Card className="border-amber-300 bg-amber-50 dark:bg-amber-950/30 dark:border-amber-800">
          <CardContent className="p-4">
            <div className="flex items-center gap-2 mb-2">
              <AlertCircle className="size-4 text-amber-600" />
              <span className="font-medium text-amber-700 dark:text-amber-400">New API Key Generated</span>
            </div>
            <p className="text-sm text-muted-foreground mb-2">Copy this key now. It will not be shown again.</p>
            <div className="flex gap-2">
              <Input value={showKey ? newKeyResult : '•'.repeat(40)} readOnly className="font-mono text-sm" />
              <Button variant="outline" size="icon" onClick={() => setShowKey(!showKey)}>{showKey ? <EyeOff className="size-4" /> : <Eye className="size-4" />}</Button>
              <Button variant="outline" size="icon" onClick={() => copyKey(newKeyResult)}><Copy className="size-4" /></Button>
            </div>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardContent className="p-0">
          {loading ? (
            <div className="p-6 space-y-3">{Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} className="h-12 w-full" />)}</div>
          ) : keys.length === 0 ? (
            <div className="p-12 text-center text-muted-foreground">No API keys generated yet</div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Name</TableHead>
                    <TableHead>Key</TableHead>
                    <TableHead>Permissions</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Usage</TableHead>
                    <TableHead>Last Used</TableHead>
                    <TableHead className="w-[50px]" />
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {keys.map((key) => (
                    <TableRow key={key.id}>
                      <TableCell>
                        <div>
                          <div className="font-medium">{key.name}</div>
                          <Badge className={typeColor[key.type] || ''}>{key.type}</Badge>
                        </div>
                      </TableCell>
                      <TableCell className="font-mono text-sm text-muted-foreground">{key.keyPrefix}•••••••</TableCell>
                      <TableCell>
                        <div className="flex gap-1 flex-wrap">
                          {key.permissions.map((p) => <Badge key={p} variant="outline" className="text-xs">{p}</Badge>)}
                        </div>
                      </TableCell>
                      <TableCell><Badge className={key.isActive ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300' : 'bg-red-100 text-red-700'}>{key.isActive ? 'Active' : 'Revoked'}</Badge></TableCell>
                      <TableCell className="text-sm">{(key.usageCount || 0).toLocaleString()} calls</TableCell>
                      <TableCell className="text-sm text-muted-foreground">{key.lastUsedAt ? timeAgo(key.lastUsedAt) : 'Never'}</TableCell>
                      <TableCell>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild><Button variant="ghost" size="icon" className="size-8"><MoreHorizontal className="size-4" /></Button></DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem className="cursor-pointer" onClick={() => handleRotate(key.id)}><RotateCw className="size-4 mr-2" /> Regenerate</DropdownMenuItem>
                            <DropdownMenuItem className="cursor-pointer text-red-600" onClick={() => handleRevoke(key.id)}><Trash2 className="size-4 mr-2" /> Revoke</DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      <Dialog open={createOpen} onOpenChange={setCreateOpen}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader><DialogTitle>Generate API Key</DialogTitle><DialogDescription>Create a new API key for headless access</DialogDescription></DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2"><Label>Key Name</Label><Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="e.g. Frontend App" /></div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Key Type</Label>
                <Select value={form.type} onValueChange={(v) => setForm({ ...form, type: v })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="public">Public (pk_live_)</SelectItem>
                    <SelectItem value="secret">Secret (sk_live_)</SelectItem>
                    <SelectItem value="admin">Admin (sk_secret_)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Expiry</Label>
                <Select value={form.expiry} onValueChange={(v) => setForm({ ...form, expiry: v })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="never">Never</SelectItem>
                    <SelectItem value="30d">30 Days</SelectItem>
                    <SelectItem value="90d">90 Days</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="space-y-2"><Label>Permissions (comma-separated)</Label><Input value={form.permissions} onChange={(e) => setForm({ ...form, permissions: e.target.value })} placeholder="read, write, admin" /></div>
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setCreateOpen(false)}>Cancel</Button>
            <Button className="bg-emerald-600 hover:bg-emerald-700" onClick={handleCreate}>Generate Key</Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
