'use client';

import { Download, FileArchive, Clock, CheckCircle, AlertCircle } from 'lucide-react';
import React, { useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from '@/components/ui/table';
import { STATUS_COLORS } from './types';
import type { DataExportRequest } from './types';

const DEMO_EXPORTS: DataExportRequest[] = [
  { id: 'DE-001', requester: 'john.doe@email.com', type: 'full_export', status: 'completed', requestedAt: '2025-02-25', completedAt: '2025-02-26', size: '24.5 MB' },
  { id: 'DE-002', requester: 'jane.smith@email.com', type: 'deletion', status: 'processing', requestedAt: '2025-03-01', completedAt: null, size: null },
  { id: 'DE-003', requester: 'bob.w@email.com', type: 'partial_export', status: 'pending', requestedAt: '2025-03-01', completedAt: null, size: null },
  { id: 'DE-004', requester: 'alice.b@email.com', type: 'full_export', status: 'failed', requestedAt: '2025-02-28', completedAt: null, size: null },
];

export function DataExport() {
  const [exports, setExports] = useState<DataExportRequest[]>(DEMO_EXPORTS);

  function processRequest(id: string) {
    setExports((prev) => prev.map((e) => e.id === id ? { ...e, status: 'processing' as const } : e));
  }

  function completeRequest(id: string) {
    setExports((prev) => prev.map((e) => e.id === id ? { ...e, status: 'completed' as const, completedAt: new Date().toISOString().split('T')[0], size: '18.2 MB' } : e));
  }

  const pendingCount = exports.filter((e) => e.status === 'pending').length;
  const processingCount = exports.filter((e) => e.status === 'processing').length;

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-3 gap-4">
        <Card><CardContent className="p-4 text-center">
          <Clock className="size-5 text-amber-600 mx-auto mb-1" />
          <div className="text-2xl font-bold">{pendingCount}</div>
          <div className="text-xs text-muted-foreground">Pending</div>
        </CardContent></Card>
        <Card><CardContent className="p-4 text-center">
          <FileArchive className="size-5 text-blue-600 mx-auto mb-1" />
          <div className="text-2xl font-bold">{processingCount}</div>
          <div className="text-xs text-muted-foreground">Processing</div>
        </CardContent></Card>
        <Card><CardContent className="p-4 text-center">
          <CheckCircle className="size-5 text-emerald-600 mx-auto mb-1" />
          <div className="text-2xl font-bold">{exports.filter((e) => e.status === 'completed').length}</div>
          <div className="text-xs text-muted-foreground">Completed</div>
        </CardContent></Card>
      </div>

      <Card>
        <CardHeader><CardTitle className="text-base flex items-center gap-2"><Download className="size-4" />Data Export Requests</CardTitle></CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow><TableHead>ID</TableHead><TableHead>Requester</TableHead><TableHead>Type</TableHead><TableHead>Status</TableHead>
                <TableHead className="hidden md:table-cell">Requested</TableHead><TableHead className="hidden lg:table-cell">Completed</TableHead><TableHead>Actions</TableHead></TableRow>
            </TableHeader>
            <TableBody>
              {exports.map((e) => (
                <TableRow key={e.id}>
                  <TableCell className="font-mono text-xs">{e.id}</TableCell>
                  <TableCell className="text-sm">{e.requester}</TableCell>
                  <TableCell><Badge variant="outline" className="text-xs">{e.type.replace('_', ' ')}</Badge></TableCell>
                  <TableCell><Badge className={STATUS_COLORS[e.status]}>{e.status}</Badge></TableCell>
                  <TableCell className="hidden md:table-cell text-sm">{e.requestedAt}</TableCell>
                  <TableCell className="hidden lg:table-cell text-sm">{e.completedAt ?? '—'}</TableCell>
                  <TableCell>
                    <div className="flex gap-1">
                      {e.status === 'pending' && <Button size="sm" variant="outline" onClick={() => processRequest(e.id)}>Process</Button>}
                      {e.status === 'processing' && <Button size="sm" variant="outline" onClick={() => completeRequest(e.id)}>Complete</Button>}
                      {e.status === 'completed' && <Button size="sm" variant="outline"><Download className="size-3" /></Button>}
                      {e.status === 'failed' && <Button size="sm" variant="outline" onClick={() => processRequest(e.id)}>Retry</Button>}
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}

export default DataExport;
