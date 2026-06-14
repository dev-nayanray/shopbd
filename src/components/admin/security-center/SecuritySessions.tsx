'use client';

import { Search, Ban, Globe, MapPin } from 'lucide-react';
import React, { useEffect, useState, useCallback } from 'react';
import { toast } from 'sonner';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import type { SessionMonitor } from './types';

export function SecuritySessions() {
  const [sessions, setSessions] = useState<SessionMonitor[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  const fetchData = useCallback(async () => {
    try {
      const res = await fetch('/api/security-center/sessions');
      if (res.ok) {
        const json = await res.json();
        setSessions(json.sessions || json.data || []);
      }
    } catch { /* use empty */ }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { fetchData(); }, [fetchData]);

  const filtered = sessions.filter((s) =>
    s.userId.toLowerCase().includes(search.toLowerCase()) ||
    (s.ip || '').includes(search) ||
    (s.userAgent || '').toLowerCase().includes(search.toLowerCase())
  );

  const handleTerminate = async (sessionId: string) => {
    try {
      const res = await fetch(`/api/security-center/sessions`, {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sessionId }),
      });
      if (res.ok) {
        toast.success('Session terminated');
        fetchData();
      }
    } catch { toast.error('Failed to terminate session'); }
  };

  if (loading) return <div className="space-y-3">{Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} className="h-12" />)}</div>;

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <Card>
          <CardContent className="p-3 text-center">
            <p className="text-xs text-muted-foreground">Active Sessions</p>
            <p className="text-xl font-bold text-emerald-600">{sessions.filter((s) => s.isActive).length}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-3 text-center">
            <p className="text-xs text-muted-foreground">Total Sessions</p>
            <p className="text-xl font-bold">{sessions.length}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-3 text-center">
            <p className="text-xs text-muted-foreground">Unique Users</p>
            <p className="text-xl font-bold">{new Set(sessions.map((s) => s.userId)).size}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-3 text-center">
            <p className="text-xs text-muted-foreground">Unique IPs</p>
            <p className="text-xl font-bold">{new Set(sessions.filter((s) => s.ip).map((s) => s.ip)).size}</p>
          </CardContent>
        </Card>
      </div>

      <div className="relative max-w-md">
        <Search className="absolute left-2.5 top-2.5 size-4 text-muted-foreground" />
        <Input placeholder="Search sessions..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-9 h-9" />
      </div>

      <Card>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>User</TableHead>
              <TableHead>IP</TableHead>
              <TableHead>Location</TableHead>
              <TableHead>Started</TableHead>
              <TableHead>Last Activity</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filtered.map((s) => (
              <TableRow key={s.id}>
                <TableCell className="font-medium">{s.userId}</TableCell>
                <TableCell className="font-mono text-sm">
                  <div className="flex items-center gap-1"><Globe className="size-3 text-muted-foreground" />{s.ip || '—'}</div>
                </TableCell>
                <TableCell className="text-sm">
                  <div className="flex items-center gap-1"><MapPin className="size-3 text-muted-foreground" />{s.location ? JSON.parse(s.location).city || s.location : '—'}</div>
                </TableCell>
                <TableCell className="text-sm text-muted-foreground">{new Date(s.startedAt).toLocaleString()}</TableCell>
                <TableCell className="text-sm text-muted-foreground">{new Date(s.lastActivity).toLocaleString()}</TableCell>
                <TableCell>
                  <Badge variant="outline" className={s.isActive ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/30 dark:text-emerald-300' : 'bg-gray-50 text-gray-700'}>
                    {s.isActive ? 'Active' : 'Ended'}
                  </Badge>
                </TableCell>
                <TableCell className="text-right">
                  {s.isActive && (
                    <Button variant="ghost" size="icon" className="size-7" onClick={() => handleTerminate(s.sessionId)}>
                      <Ban className="size-3.5 text-red-500" />
                    </Button>
                  )}
                </TableCell>
              </TableRow>
            ))}
            {filtered.length === 0 && (
              <TableRow><TableCell colSpan={7} className="text-center py-8 text-muted-foreground">No sessions found</TableCell></TableRow>
            )}
          </TableBody>
        </Table>
      </Card>
    </div>
  );
}
