'use client';

import { Plus, Trash2, Tag } from 'lucide-react';
import React, { useState } from 'react';
import { toast } from 'sonner';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import type { BlogTagItem } from './types';

interface TagsTabProps {
  tags: BlogTagItem[];
  loading: boolean;
  onRefresh: () => void;
}

export default function TagsTab({ tags, loading, onRefresh }: TagsTabProps) {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [formName, setFormName] = useState('');

  const handleCreate = async () => {
    if (!formName) { toast.error('Tag name is required'); return; }
    try {
      const res = await fetch('/api/admin/blog/tags', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: formName, slug: formName.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '') }),
      });
      if (res.ok) { toast.success('Tag created'); setDialogOpen(false); setFormName(''); onRefresh(); }
      else toast.error('Failed to create tag');
    } catch { toast.error('Failed to create tag'); }
  };

  const handleDelete = async (id: string) => {
    try {
      const res = await fetch(`/api/admin/blog/tags/${id}`, { method: 'DELETE' });
      if (res.ok) { toast.success('Tag deleted'); onRefresh(); }
    } catch { toast.error('Failed to delete tag'); }
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <Button onClick={() => setDialogOpen(true)} className="bg-emerald-600 hover:bg-emerald-700">
          <Plus className="h-4 w-4 mr-2" /> Add Tag
        </Button>
      </div>

      {/* Tag Cloud */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Tag Cloud</CardTitle>
        </CardHeader>
        <CardContent>
          {tags.length === 0 ? (
            <p className="text-sm text-muted-foreground text-center py-8">No tags yet</p>
          ) : (
            <div className="flex flex-wrap gap-2">
              {tags.map((tag) => (
                <div key={tag.id} className="flex items-center gap-1">
                  <Badge variant="secondary" className="text-sm px-3 py-1 cursor-default">
                    <Tag className="h-3 w-3 mr-1" />
                    {tag.name}
                    <span className="ml-1 text-muted-foreground">({tag.postCount})</span>
                  </Badge>
                  <Button variant="ghost" size="icon" className="h-6 w-6" onClick={() => handleDelete(tag.id)}>
                    <Trash2 className="h-3 w-3 text-red-500" />
                  </Button>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Tags List Table */}
      <Card>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b">
                  <th className="text-left py-2 px-4 font-medium text-muted-foreground">Tag</th>
                  <th className="text-left py-2 px-4 font-medium text-muted-foreground">Slug</th>
                  <th className="text-center py-2 px-4 font-medium text-muted-foreground">Posts</th>
                  <th className="w-[80px] py-2 px-4"></th>
                </tr>
              </thead>
              <tbody>
                {tags.map((tag) => (
                  <tr key={tag.id} className="border-b last:border-0">
                    <td className="py-2 px-4 font-medium">{tag.name}</td>
                    <td className="py-2 px-4 text-muted-foreground">{tag.slug}</td>
                    <td className="py-2 px-4 text-center">{tag.postCount}</td>
                    <td className="py-2 px-4">
                      <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => handleDelete(tag.id)}>
                        <Trash2 className="h-4 w-4 text-red-500" />
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add Tag</DialogTitle>
            <DialogDescription>Create a new blog tag</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Tag Name</Label>
              <Input value={formName} onChange={(e) => setFormName(e.target.value)} placeholder="Enter tag name" />
            </div>
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setDialogOpen(false)}>Cancel</Button>
              <Button onClick={handleCreate} className="bg-emerald-600 hover:bg-emerald-700">Create</Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
