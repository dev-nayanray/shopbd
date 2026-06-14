'use client';

import { FileText, Plus, History } from 'lucide-react';
import React, { useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/select';
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from '@/components/ui/table';
import { Textarea } from '@/components/ui/textarea';
import { STATUS_COLORS } from './types';
import type { Policy } from './types';

const DEMO_POLICIES: Policy[] = [
  { id: 'pol-1', name: 'Privacy Policy', type: 'privacy', version: '3.2', status: 'published', lastUpdated: '2025-02-15', effectiveDate: '2025-03-01' },
  { id: 'pol-2', name: 'Terms of Service', type: 'terms', version: '2.8', status: 'published', lastUpdated: '2025-01-20', effectiveDate: '2025-02-01' },
  { id: 'pol-3', name: 'Return Policy', type: 'return', version: '1.5', status: 'review', lastUpdated: '2025-03-01', effectiveDate: '2025-03-15' },
  { id: 'pol-4', name: 'Cookie Policy', type: 'cookie', version: '2.1', status: 'draft', lastUpdated: '2025-03-01', effectiveDate: '' },
];

const VERSION_HISTORY = [
  { policy: 'Privacy Policy', version: '3.2', date: '2025-02-15', author: 'Sarah L.' },
  { policy: 'Privacy Policy', version: '3.1', date: '2024-11-01', author: 'Sarah L.' },
  { policy: 'Terms of Service', version: '2.8', date: '2025-01-20', author: 'Mike R.' },
  { policy: 'Terms of Service', version: '2.7', date: '2024-09-15', author: 'Mike R.' },
];

export function Policies() {
  const [policies, setPolicies] = useState<Policy[]>(DEMO_POLICIES);
  const [showHistory, setShowHistory] = useState(false);
  const [newName, setNewName] = useState('');
  const [newType, setNewType] = useState('');

  function addPolicy() {
    if (!newName || !newType) return;
    const p: Policy = { id: `pol-${Date.now()}`, name: newName, type: newType as Policy['type'], version: '1.0', status: 'draft', lastUpdated: new Date().toISOString().split('T')[0], effectiveDate: '' };
    setPolicies((prev) => [...prev, p]);
    setNewName(''); setNewType('');
  }

  function publishPolicy(id: string) {
    setPolicies((prev) => prev.map((p) => p.id === id ? { ...p, status: 'published' as const, effectiveDate: new Date().toISOString().split('T')[0] } : p));
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold flex items-center gap-2"><FileText className="size-4" />Policies</h3>
        <div className="flex gap-2">
          <Button size="sm" variant="outline" onClick={() => setShowHistory(!showHistory)}><History className="size-3.5 mr-1" />{showHistory ? 'Hide History' : 'History'}</Button>
          <Dialog>
            <DialogTrigger asChild><Button size="sm" className="bg-emerald-600 hover:bg-emerald-700"><Plus className="size-3.5 mr-1" />New Policy</Button></DialogTrigger>
            <DialogContent>
              <DialogHeader><DialogTitle>Create Policy</DialogTitle></DialogHeader>
              <div className="space-y-3">
                <div><Label>Name</Label><Input value={newName} onChange={(e) => setNewName(e.target.value)} /></div>
                <div><Label>Type</Label><Select value={newType} onValueChange={setNewType}><SelectTrigger><SelectValue placeholder="Select" /></SelectTrigger><SelectContent><SelectItem value="privacy">Privacy</SelectItem><SelectItem value="terms">Terms</SelectItem><SelectItem value="return">Return</SelectItem><SelectItem value="cookie">Cookie</SelectItem></SelectContent></Select></div>
                <Button onClick={addPolicy} className="bg-emerald-600 hover:bg-emerald-700">Create Draft</Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader><TableRow><TableHead>Name</TableHead><TableHead>Type</TableHead><TableHead>Version</TableHead><TableHead>Status</TableHead><TableHead className="hidden md:table-cell">Updated</TableHead><TableHead className="hidden lg:table-cell">Effective</TableHead><TableHead>Actions</TableHead></TableRow></TableHeader>
            <TableBody>
              {policies.map((p) => (
                <TableRow key={p.id}>
                  <TableCell className="font-medium">{p.name}</TableCell>
                  <TableCell className="capitalize">{p.type}</TableCell>
                  <TableCell>v{p.version}</TableCell>
                  <TableCell><Badge className={STATUS_COLORS[p.status]}>{p.status}</Badge></TableCell>
                  <TableCell className="hidden md:table-cell text-sm">{p.lastUpdated}</TableCell>
                  <TableCell className="hidden lg:table-cell text-sm">{p.effectiveDate || '—'}</TableCell>
                  <TableCell>
                    {p.status === 'draft' || p.status === 'review' ? (
                      <Button size="sm" variant="outline" onClick={() => publishPolicy(p.id)}>Publish</Button>
                    ) : <Button size="sm" variant="outline">Edit</Button>}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {showHistory && (
        <Card>
          <CardHeader><CardTitle className="text-base">Version History</CardTitle></CardHeader>
          <CardContent className="p-0">
            <Table>
              <TableHeader><TableRow><TableHead>Policy</TableHead><TableHead>Version</TableHead><TableHead>Date</TableHead><TableHead>Author</TableHead></TableRow></TableHeader>
              <TableBody>
                {VERSION_HISTORY.map((v, i) => (
                  <TableRow key={i}><TableCell>{v.policy}</TableCell><TableCell>v{v.version}</TableCell><TableCell>{v.date}</TableCell><TableCell>{v.author}</TableCell></TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

export default Policies;
