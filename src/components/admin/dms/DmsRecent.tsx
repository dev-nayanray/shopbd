'use client';

import { Clock, File, Folder } from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { formatFileSize, getFileIcon } from './types';
import type { DmsFile } from './types';

export function DmsRecent() {
  const [loading, setLoading] = useState(true);
  const [recentFiles, setRecentFiles] = useState<DmsFile[]>([]);

  useEffect(() => { fetchRecent(); }, []);

  async function fetchRecent() {
    setLoading(true);
    try {
      const res = await fetch('/api/dms/files?limit=20');
      if (res.ok) {
        const json = await res.json();
        const files = (json.files || json.data || []) as DmsFile[];
        setRecentFiles(files.sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()));
      }
    } catch { toast.error('Failed to fetch recent files'); }
    finally { setLoading(false); }
  }

  if (loading) return <div className="space-y-3">{Array.from({ length: 8 }).map((_, i) => <Skeleton key={i} className="h-16" />)}</div>;

  const recentlyModified = recentFiles.slice(0, 10);

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Card>
          <CardHeader><CardTitle className="text-base flex items-center gap-2"><Clock className="size-4" />Recently Modified</CardTitle></CardHeader>
          <CardContent className="space-y-2">
            {recentlyModified.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-6">No recent files</p>
            ) : (
              recentlyModified.map((f) => (
                <div key={f.id} className="flex items-center gap-3 p-3 rounded-lg border hover:bg-muted/50">
                  <span className="text-lg">{getFileIcon(f.mimeType)}</span>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">{f.originalName || f.name}</p>
                    <p className="text-xs text-muted-foreground">{formatFileSize(f.size)} · v{f.version}</p>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="text-xs text-muted-foreground">{new Date(f.updatedAt).toLocaleDateString()}</p>
                    <Badge variant="outline" className="text-xs">{f.mimeType.split('/').pop()}</Badge>
                  </div>
                </div>
              ))
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle className="text-base flex items-center gap-2"><Folder className="size-4" />Quick Access</CardTitle></CardHeader>
          <CardContent>
            {recentFiles.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-6">No files available</p>
            ) : (
              <div className="grid grid-cols-2 gap-2">
                {recentFiles.slice(0, 8).map((f) => (
                  <div key={f.id} className="p-3 rounded-lg border hover:bg-muted/50 cursor-pointer">
                    <span className="text-xl">{getFileIcon(f.mimeType)}</span>
                    <p className="text-sm font-medium mt-1 truncate">{f.originalName || f.name}</p>
                    <p className="text-xs text-muted-foreground">{formatFileSize(f.size)}</p>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
