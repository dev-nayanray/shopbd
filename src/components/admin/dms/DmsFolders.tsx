'use client';

import { Plus, Search, Folder, FolderOpen, ChevronRight, ChevronDown, Edit, Trash2 } from 'lucide-react';
import React, { useEffect, useState, useCallback } from 'react';
import { toast } from 'sonner';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Skeleton } from '@/components/ui/skeleton';
import type { DmsFolder } from './types';

export function DmsFolders() {
  const [folders, setFolders] = useState<DmsFolder[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [expanded, setExpanded] = useState<Set<string>>(new Set());
  const [showDialog, setShowDialog] = useState(false);
  const [editItem, setEditItem] = useState<DmsFolder | null>(null);
  const [form, setForm] = useState({ name: '', parentId: '' });

  const fetchData = useCallback(async () => {
    try {
      const res = await fetch('/api/dms/folders');
      if (res.ok) {
        const json = await res.json();
        setFolders(json.folders || json.data || []);
      }
    } catch { toast.error('Failed to fetch folders'); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { fetchData(); }, [fetchData]);

  const toggleExpand = (id: string) => {
    setExpanded((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id); else next.add(id);
      return next;
    });
  };

  const rootFolders = folders.filter((f) => !f.parentId);
  const getChildren = (parentId: string) => folders.filter((f) => f.parentId === parentId);

  const filtered = search
    ? folders.filter((f) => f.name.toLowerCase().includes(search.toLowerCase()) || f.path.toLowerCase().includes(search.toLowerCase()))
    : rootFolders;

  const handleSave = async () => {
    try {
      const res = await fetch('/api/dms/folders', {
        method: editItem ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(editItem ? { ...form, id: editItem.id } : form),
      });
      if (res.ok) {
        toast.success(editItem ? 'Folder updated' : 'Folder created');
        setShowDialog(false);
        setEditItem(null);
        fetchData();
      }
    } catch { toast.error('Failed to save folder'); }
  };

  const handleDelete = async (id: string) => {
    try {
      const res = await fetch(`/api/dms/folders?id=${id}`, { method: 'DELETE' });
      if (res.ok) { toast.success('Folder deleted'); fetchData(); }
    } catch { toast.error('Failed to delete folder'); }
  };

  const renderFolder = (folder: DmsFolder, depth: number = 0) => {
    const children = getChildren(folder.id);
    const isExpanded = expanded.has(folder.id);

    return (
      <div key={folder.id}>
        <div
          className="flex items-center gap-2 p-2 rounded-lg hover:bg-muted/50 cursor-pointer group"
          style={{ paddingLeft: `${depth * 24 + 8}px` }}
        >
          <Button variant="ghost" size="icon" className="size-6 shrink-0" onClick={() => toggleExpand(folder.id)}>
            {children.length > 0 ? (isExpanded ? <ChevronDown className="size-3" /> : <ChevronRight className="size-3" />) : <span className="w-3" />}
          </Button>
          {isExpanded ? <FolderOpen className="size-4 text-amber-500" /> : <Folder className="size-4 text-amber-500" />}
          <span className="text-sm font-medium flex-1">{folder.name}</span>
          <Badge variant="outline" className="text-xs">{folder._count?.files ?? 0} files</Badge>
          <span className="text-xs text-muted-foreground hidden sm:inline">{folder.path}</span>
          <div className="opacity-0 group-hover:opacity-100 flex gap-1">
            <Button variant="ghost" size="icon" className="size-6" onClick={() => { setEditItem(folder); setForm({ name: folder.name, parentId: folder.parentId || '' }); setShowDialog(true); }}><Edit className="size-3" /></Button>
            <Button variant="ghost" size="icon" className="size-6" onClick={() => handleDelete(folder.id)}><Trash2 className="size-3 text-red-500" /></Button>
          </div>
        </div>
        {isExpanded && children.map((child) => renderFolder(child, depth + 1))}
      </div>
    );
  };

  if (loading) return <div className="space-y-3">{Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} className="h-10" />)}</div>;

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between">
        <div className="relative max-w-md flex-1">
          <Search className="absolute left-2.5 top-2.5 size-4 text-muted-foreground" />
          <Input placeholder="Search folders..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-9 h-9" />
        </div>
        <Button onClick={() => { setEditItem(null); setForm({ name: '', parentId: '' }); setShowDialog(true); }} className="gap-1.5"><Plus className="size-4" /> New Folder</Button>
      </div>

      <Card>
        <CardHeader className="pb-2"><CardTitle className="text-base">Folder Tree</CardTitle></CardHeader>
        <CardContent className="space-y-1">
          {(search ? filtered : rootFolders).map((folder) => renderFolder(folder))}
          {folders.length === 0 && (
            <p className="text-sm text-muted-foreground text-center py-8">No folders found. Create one to get started.</p>
          )}
        </CardContent>
      </Card>

      <Dialog open={showDialog} onOpenChange={setShowDialog}>
        <DialogContent>
          <DialogHeader><DialogTitle>{editItem ? 'Edit Folder' : 'New Folder'}</DialogTitle><DialogDescription>{editItem ? 'Rename or move folder' : 'Create a new folder'}</DialogDescription></DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2"><Label>Name</Label><Input value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} placeholder="Folder name" /></div>
            <div className="space-y-2">
              <Label>Parent Folder</Label>
              <select className="w-full h-9 rounded-md border bg-background px-3 text-sm" value={form.parentId} onChange={(e) => setForm((f) => ({ ...f, parentId: e.target.value }))}>
                <option value="">Root</option>
                {folders.filter((f) => f.id !== editItem?.id).map((f) => <option key={f.id} value={f.id}>{f.path}</option>)}
              </select>
            </div>
            <Button onClick={handleSave} className="w-full" disabled={!form.name}>{editItem ? 'Update' : 'Create'}</Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
