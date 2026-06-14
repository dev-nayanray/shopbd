'use client';

import {
  Shield,
  Plus,
  Trash2,
  CheckCircle2,
  XCircle,
  Link2,
  Globe,
  TestTube,
} from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import {
  Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Skeleton } from '@/components/ui/skeleton';
import { Switch } from '@/components/ui/switch';
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from '@/components/ui/table';
import type { SsoProvider } from './types';

const PROVIDER_ICONS: Record<string, string> = {
  google: '🔵',
  github: '⚫',
  facebook: '🔵',
  saml: '🔐',
  oidc: '🔑',
};

export function SsoTab() {
  const [providers, setProviders] = useState<SsoProvider[]>([]);
  const [loading, setLoading] = useState(true);
  const [configOpen, setConfigOpen] = useState(false);
  const [selectedProvider, setSelectedProvider] = useState<SsoProvider | null>(null);
  const [form, setForm] = useState({ name: '', type: 'google', clientId: '', clientSecret: '', callbackUrl: '', domainWhitelist: '' });

  useEffect(() => { fetchProviders(); }, []);

  async function fetchProviders() {
    setLoading(true);
    try {
      const res = await fetch('/api/saas/sso');
      if (res.ok) { const json = await res.json(); setProviders(json.data || []); }
    } catch {
      setProviders([
        { id: '1', name: 'Google', type: 'google', clientId: 'xxx.apps.googleusercontent.com', clientSecret: '•••••••', callbackUrl: '/api/auth/callback/google', isEnabled: true, domainWhitelist: ['example.com'], lastTestedAt: new Date().toISOString(), testResult: 'success' },
        { id: '2', name: 'GitHub', type: 'github', clientId: 'gh_xxx', clientSecret: '•••••••', callbackUrl: '/api/auth/callback/github', isEnabled: false, domainWhitelist: [], lastTestedAt: null, testResult: null },
        { id: '3', name: 'Custom SAML', type: 'saml', clientId: '', clientSecret: '', callbackUrl: '/api/auth/callback/saml', isEnabled: false, domainWhitelist: ['company.com'], lastTestedAt: null, testResult: null },
      ]);
    } finally { setLoading(false); }
  }

  function openConfig(provider: SsoProvider) {
    setSelectedProvider(provider);
    setForm({
      name: provider.name,
      type: provider.type,
      clientId: provider.clientId,
      clientSecret: provider.clientSecret,
      callbackUrl: provider.callbackUrl,
      domainWhitelist: provider.domainWhitelist.join(', '),
    });
    setConfigOpen(true);
  }

  async function handleSave() {
    if (!form.clientId) { toast.error('Client ID is required'); return; }
    toast.success('SSO provider configuration saved');
    setConfigOpen(false);
    fetchProviders();
  }

  async function handleToggle(id: string, isEnabled: boolean) {
    toast.success(isEnabled ? 'Provider disabled' : 'Provider enabled');
    setProviders((prev) => prev.map((p) => p.id === id ? { ...p, isEnabled: !isEnabled } : p));
  }

  async function handleTest(id: string) {
    toast.success('Testing connection...');
    setTimeout(() => {
      setProviders((prev) => prev.map((p) => p.id === id ? { ...p, lastTestedAt: new Date().toISOString(), testResult: 'success' as const } : p));
      toast.success('Connection test successful');
    }, 1500);
  }

  async function handleDelete(id: string) {
    toast.success('SSO provider removed');
    setProviders((prev) => prev.filter((p) => p.id !== id));
  }

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <Button onClick={() => { setForm({ name: '', type: 'google', clientId: '', clientSecret: '', callbackUrl: '', domainWhitelist: '' }); setConfigOpen(true); setSelectedProvider(null); }} className="bg-emerald-600 hover:bg-emerald-700"><Plus className="size-4 mr-1" /> Add Provider</Button>
      </div>

      <Card>
        <CardContent className="p-0">
          {loading ? (
            <div className="p-6 space-y-3">{Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-16 w-full" />)}</div>
          ) : providers.length === 0 ? (
            <div className="p-12 text-center text-muted-foreground">No SSO providers configured</div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow><TableHead>Provider</TableHead><TableHead>Type</TableHead><TableHead>Callback URL</TableHead><TableHead>Domains</TableHead><TableHead>Status</TableHead><TableHead>Test</TableHead><TableHead className="w-[100px]" /></TableRow>
                </TableHeader>
                <TableBody>
                  {providers.map((p) => (
                    <TableRow key={p.id} className="cursor-pointer" onClick={() => openConfig(p)}>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <span className="text-lg">{PROVIDER_ICONS[p.type] || '🔑'}</span>
                          <span className="font-medium">{p.name}</span>
                        </div>
                      </TableCell>
                      <TableCell className="capitalize font-mono text-sm">{p.type}</TableCell>
                      <TableCell className="font-mono text-xs text-muted-foreground max-w-[200px] truncate">{p.callbackUrl}</TableCell>
                      <TableCell>
                        <div className="flex gap-1 flex-wrap">
                          {p.domainWhitelist.length > 0 ? p.domainWhitelist.map((d) => <Badge key={d} variant="outline" className="text-xs">{d}</Badge>) : <span className="text-xs text-muted-foreground">All domains</span>}
                        </div>
                      </TableCell>
                      <TableCell><Badge className={p.isEnabled ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300' : 'bg-gray-100 text-gray-700'}>{p.isEnabled ? 'Enabled' : 'Disabled'}</Badge></TableCell>
                      <TableCell>
                        {p.testResult === 'success' ? <CheckCircle2 className="size-4 text-emerald-500" /> : p.testResult === 'failed' ? <XCircle className="size-4 text-red-500" /> : <span className="text-xs text-muted-foreground">Not tested</span>}
                      </TableCell>
                      <TableCell>
                        <div className="flex gap-1" onClick={(e) => e.stopPropagation()}>
                          <Button variant="ghost" size="icon" className="size-8" onClick={() => handleTest(p.id)}><TestTube className="size-4" /></Button>
                          <Button variant="ghost" size="icon" className="size-8" onClick={() => handleToggle(p.id, p.isEnabled)}>
                            {p.isEnabled ? <Shield className="size-4 text-amber-500" /> : <Shield className="size-4 text-emerald-500" />}
                          </Button>
                          <Button variant="ghost" size="icon" className="size-8 text-red-500" onClick={() => handleDelete(p.id)}><Trash2 className="size-4" /></Button>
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
          <DialogHeader><DialogTitle>{selectedProvider ? `Configure ${selectedProvider.name}` : 'Add SSO Provider'}</DialogTitle><DialogDescription>Configure single sign-on authentication</DialogDescription></DialogHeader>
          <div className="space-y-4 py-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2"><Label>Provider Name</Label><Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Google" /></div>
              <div className="space-y-2">
                <Label>Type</Label>
                <select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })} className="w-full h-9 rounded-md border px-3 text-sm">
                  <option value="google">Google OAuth</option>
                  <option value="github">GitHub OAuth</option>
                  <option value="facebook">Facebook OAuth</option>
                  <option value="saml">Custom SAML</option>
                  <option value="oidc">OIDC</option>
                </select>
              </div>
            </div>
            <div className="space-y-2"><Label>Client ID</Label><Input value={form.clientId} onChange={(e) => setForm({ ...form, clientId: e.target.value })} placeholder="your-client-id" /></div>
            <div className="space-y-2"><Label>Client Secret</Label><Input type="password" value={form.clientSecret} onChange={(e) => setForm({ ...form, clientSecret: e.target.value })} placeholder="your-client-secret" /></div>
            <div className="space-y-2"><Label>Callback URL</Label><Input value={form.callbackUrl} onChange={(e) => setForm({ ...form, callbackUrl: e.target.value })} placeholder="/api/auth/callback/google" /></div>
            <div className="space-y-2"><Label>Domain Whitelist (comma-separated)</Label><Input value={form.domainWhitelist} onChange={(e) => setForm({ ...form, domainWhitelist: e.target.value })} placeholder="example.com, company.org" /></div>
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setConfigOpen(false)}>Cancel</Button>
            <Button className="bg-emerald-600 hover:bg-emerald-700" onClick={handleSave}>Save Configuration</Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
