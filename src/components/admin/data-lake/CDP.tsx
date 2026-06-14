'use client';

import { Users, Plus, RefreshCw, Activity, TrendingUp } from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Skeleton } from '@/components/ui/skeleton';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Textarea } from '@/components/ui/textarea';
import type { CustomerProfile } from './types';

export function CDP() {
  const [profiles, setProfiles] = useState<CustomerProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [showDialog, setShowDialog] = useState(false);
  const [selectedProfile, setSelectedProfile] = useState<CustomerProfile | null>(null);

  const fetchProfiles = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/data-lake/cdp?limit=50');
      const data = await res.json();
      setProfiles(data.profiles || data.data || []);
    } catch { toast.error('Failed to fetch profiles'); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchProfiles(); }, []);

  const handleUpdateTraits = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    try {
      const res = await fetch('/api/data-lake/cdp', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: form.get('userId') || undefined,
          anonymousId: form.get('anonymousId') || undefined,
          traits: form.get('traits'),
        }),
      });
      if (res.ok) { toast.success('Profile updated'); setShowDialog(false); fetchProfiles(); }
      else toast.error('Failed to update profile');
    } catch { toast.error('Failed to update profile'); }
  };

  const getSegments = (segmentsStr: string): string[] => {
    try { return JSON.parse(segmentsStr); } catch { return []; }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold">Customer Data Platform</h3>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={fetchProfiles}><RefreshCw className="mr-1 size-3.5" />Refresh</Button>
          <Dialog open={showDialog} onOpenChange={setShowDialog}>
            <DialogTrigger asChild><Button size="sm"><Plus className="mr-1 size-3.5" />Update Profile</Button></DialogTrigger>
            <DialogContent>
              <DialogHeader><DialogTitle>Update Customer Traits</DialogTitle></DialogHeader>
              <form onSubmit={handleUpdateTraits} className="space-y-4">
                <div><Label>User ID</Label><Input name="userId" placeholder="Existing user ID" /></div>
                <div><Label>Or Anonymous ID</Label><Input name="anonymousId" placeholder="Anonymous identifier" /></div>
                <div><Label>Traits (JSON)</Label><Textarea name="traits" placeholder='{"name": "John", "city": "Dhaka"}' rows={4} /></div>
                <Button type="submit" className="w-full">Update Profile</Button>
              </form>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Total Profiles', value: profiles.length, icon: Users, color: 'text-emerald-600' },
          { label: 'Total Events', value: profiles.reduce((s, p) => s + p.totalEvents, 0), icon: Activity, color: 'text-blue-600' },
          { label: 'Avg LTV', value: `৳${profiles.length ? Math.round(profiles.reduce((s, p) => s + p.ltv, 0) / profiles.length) : 0}`, icon: TrendingUp, color: 'text-amber-600' },
          { label: 'Active Today', value: profiles.filter(p => p.lastActive && new Date(p.lastActive).toDateString() === new Date().toDateString()).length, icon: Activity, color: 'text-purple-600' },
        ].map(s => (
          <Card key={s.label}><CardContent className="p-4 flex items-center gap-3"><s.icon className={`size-5 ${s.color}`} /><div><p className="text-2xl font-bold">{s.value}</p><p className="text-xs text-muted-foreground">{s.label}</p></div></CardContent></Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2">
          <Card>
            <CardHeader className="pb-3"><CardTitle className="text-base">Customer Profiles</CardTitle></CardHeader>
            <CardContent className="p-0">
              <ScrollArea className="max-h-80">
                {loading ? <div className="p-4 space-y-2">{Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} className="h-12 w-full" />)}</div>
                : (
                  <Table>
                    <TableHeader><TableRow><TableHead>ID</TableHead><TableHead>User</TableHead><TableHead>Events</TableHead><TableHead>LTV</TableHead><TableHead>Last Active</TableHead></TableRow></TableHeader>
                    <TableBody>
                      {profiles.map(p => (
                        <TableRow key={p.id} className="cursor-pointer hover:bg-muted/50" onClick={() => setSelectedProfile(p)}>
                          <TableCell className="font-mono text-xs">{p.id.substring(0, 8)}</TableCell>
                          <TableCell className="text-sm">{p.userId || p.anonymousId || 'Anonymous'}</TableCell>
                          <TableCell><Badge variant="secondary">{p.totalEvents}</Badge></TableCell>
                          <TableCell className="font-semibold">৳{p.ltv.toFixed(2)}</TableCell>
                          <TableCell className="text-sm text-muted-foreground">{p.lastActive ? new Date(p.lastActive).toLocaleDateString() : 'Never'}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                )}
              </ScrollArea>
            </CardContent>
          </Card>
        </div>

        {selectedProfile && (
          <Card>
            <CardHeader className="pb-3"><CardTitle className="text-base">Profile Details</CardTitle></CardHeader>
            <CardContent className="space-y-3">
              <div><p className="text-xs text-muted-foreground">ID</p><p className="text-sm font-mono">{selectedProfile.id.substring(0, 16)}</p></div>
              <div><p className="text-xs text-muted-foreground">User</p><p className="text-sm">{selectedProfile.userId || selectedProfile.anonymousId || 'Anonymous'}</p></div>
              <div><p className="text-xs text-muted-foreground">LTV</p><p className="text-sm font-bold">৳{selectedProfile.ltv.toFixed(2)}</p></div>
              <div><p className="text-xs text-muted-foreground">Total Events</p><p className="text-sm">{selectedProfile.totalEvents}</p></div>
              <div>
                <p className="text-xs text-muted-foreground mb-1">Segments</p>
                <div className="flex flex-wrap gap-1">
                  {getSegments(selectedProfile.segments).map((seg, i) => (
                    <Badge key={i} variant="secondary" className="text-xs">{seg}</Badge>
                  ))}
                  {getSegments(selectedProfile.segments).length === 0 && <span className="text-xs text-muted-foreground">No segments</span>}
                </div>
              </div>
              <Button variant="outline" size="sm" className="w-full" onClick={() => setSelectedProfile(null)}>Close</Button>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
