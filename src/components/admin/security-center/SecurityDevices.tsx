'use client';

import { Search, Monitor, Smartphone, Tablet, Shield, ShieldOff } from 'lucide-react';
import React, { useEffect, useState, useCallback } from 'react';
import { toast } from 'sonner';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import type { DeviceTrust } from './types';

export function SecurityDevices() {
  const [devices, setDevices] = useState<DeviceTrust[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  const fetchData = useCallback(async () => {
    try {
      const res = await fetch('/api/security-center/devices');
      if (res.ok) {
        const json = await res.json();
        setDevices(json.devices || json.data || []);
      }
    } catch { /* use empty */ }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { fetchData(); }, [fetchData]);

  const filtered = devices.filter((d) =>
    (d.deviceName || '').toLowerCase().includes(search.toLowerCase()) ||
    d.userId.toLowerCase().includes(search.toLowerCase()) ||
    (d.ip || '').includes(search)
  );

  const getDeviceIcon = (type: string | null) => {
    switch (type) {
      case 'mobile': return <Smartphone className="size-4" />;
      case 'tablet': return <Tablet className="size-4" />;
      default: return <Monitor className="size-4" />;
    }
  };

  const handleTrust = async (device: DeviceTrust) => {
    try {
      const res = await fetch(`/api/security-center/devices`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: device.id, isTrusted: !device.isTrusted }),
      });
      if (res.ok) {
        toast.success(device.isTrusted ? 'Device untrusted' : 'Device trusted');
        fetchData();
      }
    } catch { toast.error('Failed to update device'); }
  };

  const handleRevoke = async (deviceId: string) => {
    try {
      const res = await fetch(`/api/security-center/devices?id=${deviceId}`, { method: 'DELETE' });
      if (res.ok) { toast.success('Device access revoked'); fetchData(); }
    } catch { toast.error('Failed to revoke device'); }
  };

  if (loading) return <div className="space-y-3">{Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} className="h-12" />)}</div>;

  return (
    <div className="space-y-4">
      <div className="relative max-w-md">
        <Search className="absolute left-2.5 top-2.5 size-4 text-muted-foreground" />
        <Input placeholder="Search devices..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-9 h-9" />
      </div>

      <Card>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Device</TableHead>
              <TableHead>User</TableHead>
              <TableHead>OS / Browser</TableHead>
              <TableHead>IP</TableHead>
              <TableHead>Trust</TableHead>
              <TableHead>Last Active</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filtered.map((d) => (
              <TableRow key={d.id}>
                <TableCell className="font-medium">
                  <div className="flex items-center gap-2">
                    {getDeviceIcon(d.deviceType)}
                    <span>{d.deviceName || d.deviceId.slice(0, 8)}</span>
                  </div>
                </TableCell>
                <TableCell className="text-sm">{d.userId}</TableCell>
                <TableCell className="text-sm">{d.os || '—'} / {d.browser || '—'}</TableCell>
                <TableCell className="font-mono text-sm">{d.ip || '—'}</TableCell>
                <TableCell>
                  <Badge variant="outline" className={d.isTrusted ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/30 dark:text-emerald-300' : 'bg-red-50 text-red-700 dark:bg-red-950/30 dark:text-red-300'}>
                    {d.isTrusted ? 'Trusted' : 'Untrusted'}
                  </Badge>
                </TableCell>
                <TableCell className="text-sm text-muted-foreground">{d.lastSeenAt ? new Date(d.lastSeenAt).toLocaleDateString() : '—'}</TableCell>
                <TableCell className="text-right">
                  <div className="flex justify-end gap-1">
                    <Button variant="ghost" size="icon" className="size-7" onClick={() => handleTrust(d)}>
                      {d.isTrusted ? <ShieldOff className="size-3.5 text-amber-500" /> : <Shield className="size-3.5 text-emerald-500" />}
                    </Button>
                    <Button variant="ghost" size="icon" className="size-7" onClick={() => handleRevoke(d.id)}>
                      <span className="text-red-500 text-xs">✕</span>
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
            {filtered.length === 0 && (
              <TableRow><TableCell colSpan={7} className="text-center py-8 text-muted-foreground">No devices found</TableCell></TableRow>
            )}
          </TableBody>
        </Table>
      </Card>
    </div>
  );
}
