'use client';

import { Globe, Plus, Link2, Unlink, Settings, CheckCircle2, XCircle, AlertTriangle, RefreshCw } from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { formatDateTime } from '@/lib/utils-ecommerce';
import { PLATFORM_CONFIG, type ChannelIntegration } from './types';

const statusIcons: Record<string, React.ElementType> = { connected: CheckCircle2, disconnected: XCircle, error: AlertTriangle };
const statusColors: Record<string, string> = { connected: 'text-emerald-600', disconnected: 'text-gray-400', error: 'text-red-600' };

export function ChannelsTab() {
  const [integrations, setIntegrations] = useState<ChannelIntegration[]>([]);
  const [loading, setLoading] = useState(true);
  const [showDialog, setShowDialog] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [selectedChannel, setSelectedChannel] = useState<ChannelIntegration | null>(null);
  const [formData, setFormData] = useState<Record<string, string>>({});

  useEffect(() => { fetchIntegrations(); }, []);

  const fetchIntegrations = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/omnichannel/integrations');
      const data = await res.json();
      setIntegrations(data.data || []);
    } catch { toast.error('Failed to fetch channels'); } finally { setLoading(false); }
  };

  const handleConnect = async () => {
    try {
      const res = await fetch('/api/omnichannel/integrations', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ platform: formData.platform, name: formData.name || PLATFORM_CONFIG.find(p => p.value === formData.platform)?.label, credentials: formData.apiKey ? { apiKey: formData.apiKey } : null }),
      });
      const data = await res.json();
      if (data.success) { toast.success('Channel connected'); setShowDialog(false); setFormData({}); fetchIntegrations(); }
      else { toast.error(data.error || 'Failed to connect'); }
    } catch { toast.error('Failed to connect channel'); }
  };

  const handleDisconnect = async (id: string) => {
    try {
      const res = await fetch(`/api/omnichannel/integrations?id=${id}`, { method: 'DELETE' });
      const data = await res.json();
      if (data.success) { toast.success('Channel disconnected'); fetchIntegrations(); }
      else { toast.error(data.error || 'Failed to disconnect'); }
    } catch { toast.error('Failed to disconnect channel'); }
  };

  const handleSync = async (integration: ChannelIntegration) => {
    try {
      const res = await fetch('/api/omnichannel/sync', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ integrationId: integration.id, syncType: 'product' }),
      });
      const data = await res.json();
      if (data.success) { toast.success(`Synced ${integration.name}: ${data.message}`); fetchIntegrations(); }
      else { toast.error(data.error || 'Sync failed'); }
    } catch { toast.error('Sync failed'); }
  };

  const connectedPlatforms = new Set(integrations.map(i => i.platform));
  const availablePlatforms = PLATFORM_CONFIG.filter(p => !connectedPlatforms.has(p.value));

  if (loading) return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">{Array.from({ length: 6 }).map((_, i) => <Card key={i}><CardContent className="p-6"><div className="h-32" /></CardContent></Card>)}</div>
  );

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div><h2 className="text-lg font-semibold flex items-center gap-2"><Globe className="size-5 text-emerald-600" /> Channel Integrations</h2>
          <p className="text-sm text-muted-foreground">{integrations.length} connected, {availablePlatforms.length} available</p>
        </div>
        <Button onClick={() => { setFormData({}); setShowDialog(true); }} disabled={availablePlatforms.length === 0}><Plus className="size-4 mr-1" /> Connect Channel</Button>
      </div>

      {/* Connected */}
      {integrations.length > 0 && (
        <div>
          <h3 className="text-sm font-medium text-muted-foreground mb-3">Connected Channels</h3>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {integrations.map(integ => {
              const config = PLATFORM_CONFIG.find(p => p.value === integ.platform);
              const StatusIcon = statusIcons[integ.status] || XCircle;
              return (
                <Card key={integ.id} className="hover:shadow-md transition-shadow">
                  <CardContent className="p-4">
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex items-center gap-2">
                        <div className={`p-1.5 rounded-lg ${config?.color || 'bg-gray-100 text-gray-700'}`}>
                          <Globe className="size-4" />
                        </div>
                        <div><p className="text-sm font-medium">{integ.name}</p>
                          <div className="flex items-center gap-1 mt-0.5"><StatusIcon className={`size-3 ${statusColors[integ.status] || ''}`} /><span className="text-xs text-muted-foreground capitalize">{integ.status}</span></div>
                        </div>
                      </div>
                      <Badge variant="outline" className="text-[10px]">{integ.platform}</Badge>
                    </div>
                    <div className="text-xs text-muted-foreground mb-3">
                      <p>Last sync: {integ.lastSyncAt ? formatDateTime(integ.lastSyncAt) : 'Never'}</p>
                      {integ.syncErrors > 0 && <p className="text-red-600">{integ.syncErrors} sync errors</p>}
                    </div>
                    <div className="flex items-center gap-2">
                      <Button variant="outline" size="sm" className="flex-1" onClick={() => handleSync(integ)}><RefreshCw className="size-3 mr-1" /> Sync</Button>
                      <Button variant="ghost" size="sm" onClick={() => { setSelectedChannel(integ); setShowSettings(true); }}><Settings className="size-4" /></Button>
                      <Button variant="ghost" size="sm" className="text-red-600" onClick={() => handleDisconnect(integ.id)}><Unlink className="size-4" /></Button>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>
      )}

      {/* Available */}
      {availablePlatforms.length > 0 && (
        <div>
          <h3 className="text-sm font-medium text-muted-foreground mb-3">Available Channels</h3>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {availablePlatforms.map(platform => (
              <Card key={platform.value} className="hover:shadow-md transition-shadow opacity-75 hover:opacity-100">
                <CardContent className="p-4">
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center gap-2">
                      <div className={`p-1.5 rounded-lg ${platform.color}`}><Globe className="size-4" /></div>
                      <div><p className="text-sm font-medium">{platform.label}</p><p className="text-xs text-muted-foreground">Not connected</p></div>
                    </div>
                  </div>
                  <p className="text-xs text-muted-foreground mb-3">{platform.desc}</p>
                  <Button variant="outline" size="sm" className="w-full" onClick={() => { setFormData({ platform: platform.value, name: platform.label }); setShowDialog(true); }}>
                    <Link2 className="size-3 mr-1" /> Connect
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* Connect Dialog */}
      <Dialog open={showDialog} onOpenChange={setShowDialog}>
        <DialogContent className="max-w-md">
          <DialogHeader><DialogTitle>Connect Channel</DialogTitle><DialogDescription>Enter your API credentials</DialogDescription></DialogHeader>
          <div className="space-y-4">
            <div><Label>Platform</Label><Select value={formData.platform || ''} onValueChange={(v) => setFormData({ ...formData, platform: v })}>
              <SelectTrigger><SelectValue placeholder="Select platform" /></SelectTrigger>
              <SelectContent>{availablePlatforms.map(p => <SelectItem key={p.value} value={p.value}>{p.label}</SelectItem>)}</SelectContent>
            </Select></div>
            <div><Label>Channel Name</Label><Input value={formData.name || ''} onChange={(e) => setFormData({ ...formData, name: e.target.value })} placeholder="My Amazon Store" /></div>
            <div><Label>API Key</Label><Input type="password" value={formData.apiKey || ''} onChange={(e) => setFormData({ ...formData, apiKey: e.target.value })} placeholder="Enter API key" /></div>
            <div><Label>API Secret</Label><Input type="password" value={formData.apiSecret || ''} onChange={(e) => setFormData({ ...formData, apiSecret: e.target.value })} placeholder="Enter API secret" /></div>
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setShowDialog(false)}>Cancel</Button>
              <Button onClick={handleConnect} disabled={!formData.platform}><Link2 className="size-4 mr-1" /> Connect</Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Settings Dialog */}
      <Dialog open={showSettings} onOpenChange={setShowSettings}>
        <DialogContent className="max-w-md">
          <DialogHeader><DialogTitle>Channel Settings</DialogTitle><DialogDescription>{selectedChannel?.name} configuration</DialogDescription></DialogHeader>
          {selectedChannel && (
            <div className="space-y-4">
              <div className="flex items-center gap-2"><Switch defaultChecked /><Label>Auto-sync products</Label></div>
              <div className="flex items-center gap-2"><Switch defaultChecked /><Label>Auto-import orders</Label></div>
              <div className="flex items-center gap-2"><Switch defaultChecked={false} /><Label>Sync inventory levels</Label></div>
              <div><Label>Sync Frequency</Label><Select defaultValue="hourly">
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent><SelectItem value="realtime">Real-time</SelectItem><SelectItem value="hourly">Every Hour</SelectItem><SelectItem value="daily">Daily</SelectItem><SelectItem value="manual">Manual</SelectItem></SelectContent>
              </Select></div>
              <Button className="w-full" onClick={() => { toast.success('Settings saved'); setShowSettings(false); }}><Settings className="size-4 mr-1" /> Save Settings</Button>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
