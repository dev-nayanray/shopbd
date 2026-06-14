'use client';

import { Plus, Search, Download, Upload, Lock, Unlock, Eye, History, Trash2 } from 'lucide-react';
import React, { useEffect, useState, useCallback } from 'react';
import { toast } from 'sonner';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Separator } from '@/components/ui/separator';
import { Skeleton } from '@/components/ui/skeleton';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { formatFileSize, getFileIcon } from './types';
import type { DmsFile, DmsFileVersion } from './types';

export function DmsFiles() {
  const [files, setFiles] = useState<DmsFile[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('all');
  const [showUpload, setShowUpload] = useState(false);
  const [showDetail, setShowDetail] = useState<DmsFile | null>(null);
  const [versions, setVersions] = useState<DmsFileVersion[]>([]);
  const [uploadForm, setUploadForm] = useState({ name: '', originalName: '', mimeType: 'application/pdf', size: 1024, path: 'https://example.com/demo.pdf', folderId: '', url: '' });

  const fetchData = useCallback(async () => {
    try {
      const res = await fetch('/api/dms/files');
      if (res.ok) {
        const json = await res.json();
        setFiles(json.files || json.data || []);
      }
    } catch { toast.error('Failed to fetch files'); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { fetchData(); }, [fetchData]);

  const filtered = files.filter((f) => {
    const matchSearch = f.name.toLowerCase().includes(search.toLowerCase()) || f.originalName.toLowerCase().includes(search.toLowerCase());
    const matchType = typeFilter === 'all' || f.mimeType.startsWith(typeFilter);
    return matchSearch && matchType;
  });

  const handleUpload = async () => {
    try {
      const res = await fetch('/api/dms/files', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(uploadForm),
      });
      if (res.ok) {
        toast.success('File uploaded');
        setShowUpload(false);
        fetchData();
      }
    } catch { toast.error('Failed to upload file'); }
  };

  const viewVersions = async (file: DmsFile) => {
    setShowDetail(file);
    try {
      const res = await fetch(`/api/dms/files/${file.id}/versions`);
      if (res.ok) {
        const json = await res.json();
        setVersions(json.versions || json.data || []);
      }
    } catch { /* ignore */ }
  };

  const toggleLock = async (file: DmsFile) => {
    try {
      const res = await fetch(`/api/dms/files/${file.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isLocked: !file.isLocked }),
      });
      if (res.ok) { toast.success(file.isLocked ? 'File unlocked' : 'File locked'); fetchData(); }
    } catch { toast.error('Failed to toggle lock'); }
  };

  if (loading) return <div className="space-y-3">{Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} className="h-12" />)}</div>;

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between">
        <div className="flex gap-2 flex-1 max-w-lg">
          <div className="relative flex-1">
            <Search className="absolute left-2.5 top-2.5 size-4 text-muted-foreground" />
            <Input placeholder="Search files..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-9 h-9" />
          </div>
          <Select value={typeFilter} onValueChange={setTypeFilter}>
            <SelectTrigger className="w-32 h-9"><SelectValue placeholder="Type" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All</SelectItem>
              <SelectItem value="image/">Images</SelectItem>
              <SelectItem value="application/">Documents</SelectItem>
              <SelectItem value="text/">Text</SelectItem>
              <SelectItem value="video/">Videos</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <Button onClick={() => setShowUpload(true)} className="gap-1.5"><Upload className="size-4" /> Upload</Button>
      </div>

      <Card>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Name</TableHead>
              <TableHead>Type</TableHead>
              <TableHead className="text-right">Size</TableHead>
              <TableHead>Modified</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filtered.map((f) => (
              <TableRow key={f.id}>
                <TableCell className="font-medium">
                  <div className="flex items-center gap-2">
                    <span>{getFileIcon(f.mimeType)}</span>
                    <span className="truncate max-w-[200px]">{f.originalName || f.name}</span>
                    {f.isLocked && <Lock className="size-3 text-amber-500" />}
                  </div>
                </TableCell>
                <TableCell><Badge variant="outline" className="text-xs">{f.mimeType.split('/').pop()}</Badge></TableCell>
                <TableCell className="text-right text-sm">{formatFileSize(f.size)}</TableCell>
                <TableCell className="text-sm text-muted-foreground">{new Date(f.updatedAt).toLocaleDateString()}</TableCell>
                <TableCell>
                  <Badge variant="outline" className={f.isLocked ? 'bg-amber-50 text-amber-700' : 'bg-emerald-50 text-emerald-700'}>
                    {f.isLocked ? 'Locked' : 'Available'}
                  </Badge>
                </TableCell>
                <TableCell className="text-right">
                  <div className="flex justify-end gap-1">
                    <Button variant="ghost" size="icon" className="size-7" onClick={() => viewVersions(f)}><History className="size-3.5" /></Button>
                    <Button variant="ghost" size="icon" className="size-7" onClick={() => toggleLock(f)}>
                      {f.isLocked ? <Unlock className="size-3.5" /> : <Lock className="size-3.5" />}
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
            {filtered.length === 0 && (
              <TableRow><TableCell colSpan={6} className="text-center py-8 text-muted-foreground">No files found</TableCell></TableRow>
            )}
          </TableBody>
        </Table>
      </Card>

      {/* Version History Dialog */}
      <Dialog open={!!showDetail} onOpenChange={() => setShowDetail(null)}>
        <DialogContent className="max-w-lg">
          <DialogHeader><DialogTitle>Version History</DialogTitle><DialogDescription>{showDetail?.originalName || showDetail?.name}</DialogDescription></DialogHeader>
          {showDetail && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-3 text-sm">
                <div><span className="text-muted-foreground">Type:</span> {showDetail.mimeType}</div>
                <div><span className="text-muted-foreground">Size:</span> {formatFileSize(showDetail.size)}</div>
                <div><span className="text-muted-foreground">Current Version:</span> v{showDetail.version}</div>
                <div><span className="text-muted-foreground">Status:</span> {showDetail.isLocked ? 'Locked' : 'Available'}</div>
              </div>
              <Separator />
              {versions.length > 0 ? (
                <div className="space-y-2">
                  {versions.map((v) => (
                    <div key={v.id} className="flex items-center justify-between p-2 rounded border text-sm">
                      <div>
                        <span className="font-medium">v{v.version}</span>
                        {v.changeNote && <span className="text-muted-foreground ml-2">- {v.changeNote}</span>}
                      </div>
                      <span className="text-xs text-muted-foreground">{new Date(v.createdAt).toLocaleDateString()}</span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-muted-foreground text-center py-4">No version history available</p>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Upload Dialog */}
      <Dialog open={showUpload} onOpenChange={setShowUpload}>
        <DialogContent>
          <DialogHeader><DialogTitle>Upload File</DialogTitle><DialogDescription>Add a new file to the document management system</DialogDescription></DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2"><Label>File Name</Label><Input value={uploadForm.name} onChange={(e) => setUploadForm((f) => ({ ...f, name: e.target.value, originalName: e.target.value }))} placeholder="File name" /></div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2"><Label>MIME Type</Label><Input value={uploadForm.mimeType} onChange={(e) => setUploadForm((f) => ({ ...f, mimeType: e.target.value }))} placeholder="e.g., application/pdf" /></div>
              <div className="space-y-2"><Label>Size (bytes)</Label><Input type="number" value={uploadForm.size} onChange={(e) => setUploadForm((f) => ({ ...f, size: parseInt(e.target.value) || 0 }))} /></div>
            </div>
            <div className="space-y-2"><Label>File URL (Demo)</Label><Input value={uploadForm.url} onChange={(e) => setUploadForm((f) => ({ ...f, url: e.target.value, path: e.target.value }))} placeholder="https://example.com/file.pdf" /></div>
            <div className="space-y-2"><Label>Folder</Label><Input value={uploadForm.folderId} onChange={(e) => setUploadForm((f) => ({ ...f, folderId: e.target.value }))} placeholder="Folder ID (optional)" /></div>
            <Button onClick={handleUpload} className="w-full" disabled={!uploadForm.name}>Upload File</Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
