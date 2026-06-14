'use client';

import { Edit3, User } from 'lucide-react';
import React, { useState } from 'react';
import { toast } from 'sonner';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Textarea } from '@/components/ui/textarea';
import type { BlogAuthorItem } from './types';

interface AuthorsTabProps {
  authors: BlogAuthorItem[];
  loading: boolean;
  onRefresh: () => void;
}

export default function AuthorsTab({ authors, loading, onRefresh }: AuthorsTabProps) {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingAuthor, setEditingAuthor] = useState<BlogAuthorItem | null>(null);
  const [formBio, setFormBio] = useState('');
  const [formAvatar, setFormAvatar] = useState('');

  const openEdit = (author: BlogAuthorItem) => {
    setEditingAuthor(author);
    setFormBio(author.bio || '');
    setFormAvatar(author.avatar || '');
    setDialogOpen(true);
  };

  const handleSave = async () => {
    if (!editingAuthor) return;
    try {
      const res = await fetch(`/api/admin/blog/authors/${editingAuthor.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ bio: formBio, avatar: formAvatar }),
      });
      if (res.ok) { toast.success('Author updated'); setDialogOpen(false); onRefresh(); }
      else toast.error('Failed to update author');
    } catch { toast.error('Failed to update author'); }
  };

  return (
    <div className="space-y-4">
      <Card>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Author</TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead className="text-center">Posts</TableHead>
                  <TableHead>Bio</TableHead>
                  <TableHead className="w-[80px]">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {authors.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={5} className="text-center text-muted-foreground py-8">No authors yet</TableCell>
                  </TableRow>
                ) : (
                  authors.map((author) => (
                    <TableRow key={author.id}>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <Avatar className="h-8 w-8">
                            <AvatarImage src={author.avatar || undefined} />
                            <AvatarFallback><User className="h-4 w-4" /></AvatarFallback>
                          </Avatar>
                          <span className="font-medium">{author.name}</span>
                        </div>
                      </TableCell>
                      <TableCell className="text-muted-foreground text-sm">{author.email}</TableCell>
                      <TableCell className="text-center"><Badge variant="secondary">{author.postCount}</Badge></TableCell>
                      <TableCell className="text-muted-foreground text-sm max-w-[200px] truncate">{author.bio || '-'}</TableCell>
                      <TableCell>
                        <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => openEdit(author)}>
                          <Edit3 className="h-4 w-4" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit Author</DialogTitle>
            <DialogDescription>Update {editingAuthor?.name}&apos;s profile</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <Avatar className="h-12 w-12">
                <AvatarImage src={formAvatar || editingAuthor?.avatar || undefined} />
                <AvatarFallback><User className="h-6 w-6" /></AvatarFallback>
              </Avatar>
              <div>
                <p className="font-medium">{editingAuthor?.name}</p>
                <p className="text-sm text-muted-foreground">{editingAuthor?.email}</p>
              </div>
            </div>
            <div className="space-y-2">
              <Label>Avatar URL</Label>
              <Input value={formAvatar} onChange={(e) => setFormAvatar(e.target.value)} placeholder="https://..." />
            </div>
            <div className="space-y-2">
              <Label>Bio</Label>
              <Textarea value={formBio} onChange={(e) => setFormBio(e.target.value)} placeholder="Author bio..." rows={4} />
            </div>
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setDialogOpen(false)}>Cancel</Button>
              <Button onClick={handleSave} className="bg-emerald-600 hover:bg-emerald-700">Save</Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
