'use client';

import { ShieldCheck, Plus, RefreshCw, CheckCircle2, XCircle, Clock } from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Textarea } from '@/components/ui/textarea';
import { CERT_STATUS_COLORS } from './types';
import type { DigitalCertificate } from './types';

export function Certificates() {
  const [certificates, setCertificates] = useState<DigitalCertificate[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('all');
  const [showDialog, setShowDialog] = useState(false);

  const fetchCerts = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (statusFilter !== 'all') params.set('status', statusFilter);
      params.set('limit', '50');
      const res = await fetch(`/api/blockchain/certificates?${params}`);
      const data = await res.json();
      setCertificates(data.certificates || data.data || []);
    } catch { toast.error('Failed to fetch certificates'); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchCerts(); }, []);

  const handleIssue = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    try {
      const res = await fetch('/api/blockchain/certificates', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          productId: form.get('productId') || undefined,
          certificateData: form.get('certificateData'), issuer: form.get('issuer'),
          expiresAt: form.get('expiresAt') || undefined, verificationUrl: form.get('verificationUrl') || undefined,
        }),
      });
      if (res.ok) { toast.success('Certificate issued'); setShowDialog(false); fetchCerts(); }
      else toast.error('Failed to issue certificate');
    } catch { toast.error('Failed to issue certificate'); }
  };

  const handleRevoke = async (id: string) => {
    try {
      const res = await fetch(`/api/blockchain/certificates/${id}`, {
        method: 'PUT', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: 'revoked' }),
      });
      if (res.ok) { toast.success('Certificate revoked'); fetchCerts(); }
      else toast.error('Failed to revoke');
    } catch { toast.error('Failed to revoke'); }
  };

  const getStatusIcon = (status: string) => {
    const icons: Record<string, React.ElementType> = { active: CheckCircle2, expired: Clock, revoked: XCircle };
    return icons[status] || Clock;
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between">
        <div className="flex gap-2 flex-wrap">
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-[150px]"><SelectValue placeholder="Status" /></SelectTrigger>
            <SelectContent><SelectItem value="all">All Status</SelectItem><SelectItem value="active">Active</SelectItem><SelectItem value="expired">Expired</SelectItem><SelectItem value="revoked">Revoked</SelectItem></SelectContent>
          </Select>
          <Button variant="outline" size="sm" onClick={fetchCerts}><RefreshCw className="mr-1 size-3.5" />Refresh</Button>
        </div>
        <Dialog open={showDialog} onOpenChange={setShowDialog}>
          <DialogTrigger asChild><Button size="sm"><Plus className="mr-1 size-3.5" />Issue Certificate</Button></DialogTrigger>
          <DialogContent>
            <DialogHeader><DialogTitle>Issue Digital Certificate</DialogTitle></DialogHeader>
            <form onSubmit={handleIssue} className="space-y-4">
              <div><Label>Product ID</Label><Input name="productId" placeholder="Product ID (optional)" /></div>
              <div><Label>Certificate Data (JSON) *</Label><Textarea name="certificateData" placeholder='{"product": "Organic Honey"}' rows={4} required /></div>
              <div><Label>Issuer *</Label><Input name="issuer" placeholder="e.g. ShopBD CA" required /></div>
              <div><Label>Expires At</Label><Input name="expiresAt" type="date" /></div>
              <div><Label>Verification URL</Label><Input name="verificationUrl" placeholder="https://verify.shopbd.com/..." /></div>
              <Button type="submit" className="w-full"><ShieldCheck className="mr-1 size-4" />Issue Certificate</Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <Card>
        <CardHeader className="pb-3"><CardTitle className="text-base">Certificates</CardTitle></CardHeader>
        <CardContent className="p-0">
          <ScrollArea className="max-h-96">
            {loading ? <div className="p-4 space-y-2">{Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} className="h-12 w-full" />)}</div>
            : certificates.length === 0 ? <div className="p-8 text-center text-muted-foreground"><ShieldCheck className="mx-auto mb-2 size-8 opacity-50" /><p>No certificates found</p></div>
            : (
              <Table>
                <TableHeader><TableRow><TableHead>Hash</TableHead><TableHead>Issuer</TableHead><TableHead>Product</TableHead><TableHead>Status</TableHead><TableHead>Issued</TableHead><TableHead>Actions</TableHead></TableRow></TableHeader>
                <TableBody>
                  {certificates.map(cert => {
                    const StatusIcon = getStatusIcon(cert.status);
                    return (
                      <TableRow key={cert.id}>
                        <TableCell className="font-mono text-xs">{cert.certificateHash.substring(0, 16)}...</TableCell>
                        <TableCell className="text-sm">{cert.issuer}</TableCell>
                        <TableCell className="text-sm font-mono">{cert.productId?.substring(0, 8) || '-'}</TableCell>
                        <TableCell><Badge className={CERT_STATUS_COLORS[cert.status] || ''} ><StatusIcon className="size-3 mr-1" />{cert.status}</Badge></TableCell>
                        <TableCell className="text-sm text-muted-foreground">{new Date(cert.issuedAt).toLocaleDateString()}</TableCell>
                        <TableCell>{cert.status === 'active' && <Button variant="ghost" size="sm" className="text-destructive hover:text-destructive" onClick={() => handleRevoke(cert.id)}>Revoke</Button>}</TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            )}
          </ScrollArea>
        </CardContent>
      </Card>
    </div>
  );
}
