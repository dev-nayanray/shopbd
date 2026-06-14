'use client';

import { File, Folder, HardDrive, Clock } from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { formatFileSize, getFileIcon } from './types';
import type { DmsFile } from './types';

export function DmsOverview() {
  const [loading, setLoading] = useState(true);
  const [totalFiles, setTotalFiles] = useState(0);
  const [totalFolders, setTotalFolders] = useState(0);
  const [storageUsed, setStorageUsed] = useState(0);
  const [pendingApprovals, setPendingApprovals] = useState(0);
  const [recentFiles, setRecentFiles] = useState<DmsFile[]>([]);

  useEffect(() => { fetchOverview(); }, []);

  async function fetchOverview() {
    setLoading(true);
    try {
      const [filesRes, foldersRes] = await Promise.allSettled([
        fetch('/api/dms/files?limit=5'),
        fetch('/api/dms/folders'),
      ]);

      if (filesRes.status === 'fulfilled' && filesRes.value.ok) {
        const json = await filesRes.value.json();
        const files = json.files || json.data || [];
        setTotalFiles(files.length);
        setStorageUsed(files.reduce((s: number, f: DmsFile) => s + f.size, 0));
        setRecentFiles(files.slice(0, 5));
        let pending = 0;
        files.forEach((f: DmsFile) => {
          if (f.approvals) pending += f.approvals.filter((a: { status: string }) => a.status === 'pending').length;
        });
        setPendingApprovals(pending);
      }

      if (foldersRes.status === 'fulfilled' && foldersRes.value.ok) {
        const json = await foldersRes.value.json();
        setTotalFolders((json.folders || json.data || []).length);
      }
    } catch { console.error('Failed to fetch DMS overview'); }
    finally { setLoading(false); }
  }

  if (loading) return <div className="grid grid-cols-1 md:grid-cols-2 gap-4">{Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} className="h-32" />)}</div>;

  const metrics = [
    { label: 'Total Files', value: totalFiles, icon: File, color: 'text-emerald-600', bg: 'bg-emerald-50 dark:bg-emerald-950/30' },
    { label: 'Folders', value: totalFolders, icon: Folder, color: 'text-amber-600', bg: 'bg-amber-50 dark:bg-amber-950/30' },
    { label: 'Storage Used', value: formatFileSize(storageUsed), icon: HardDrive, color: 'text-cyan-600', bg: 'bg-cyan-50 dark:bg-cyan-950/30' },
    { label: 'Pending Approvals', value: pendingApprovals, icon: Clock, color: 'text-orange-600', bg: 'bg-orange-50 dark:bg-orange-950/30' },
  ];

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {metrics.map((m) => (
          <Card key={m.label}>
            <CardContent className="p-4">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm text-muted-foreground">{m.label}</span>
                <div className={`size-8 rounded-lg ${m.bg} flex items-center justify-center`}>
                  <m.icon className={`size-4 ${m.color}`} />
                </div>
              </div>
              <div className="text-2xl font-bold">{m.value}</div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card>
        <CardHeader><CardTitle className="text-base flex items-center gap-2"><Clock className="size-4" />Recent Activity</CardTitle></CardHeader>
        <CardContent className="space-y-3">
          {recentFiles.length === 0 ? (
            <p className="text-sm text-muted-foreground text-center py-6">No recent activity</p>
          ) : (
            recentFiles.map((f) => (
              <div key={f.id} className="flex items-center gap-3 p-3 rounded-lg border">
                <span className="text-lg">{getFileIcon(f.mimeType)}</span>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium truncate">{f.originalName || f.name}</p>
                  <p className="text-xs text-muted-foreground">{formatFileSize(f.size)} · v{f.version}</p>
                </div>
                <span className="text-xs text-muted-foreground shrink-0">{new Date(f.updatedAt).toLocaleDateString()}</span>
              </div>
            ))
          )}
        </CardContent>
      </Card>
    </div>
  );
}
