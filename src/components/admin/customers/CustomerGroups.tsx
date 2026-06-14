'use client';

import {
  Plus,
  Pencil,
  Trash2,
  Users,
  Tag,
} from 'lucide-react';
import React, { useState, useEffect } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Skeleton } from '@/components/ui/skeleton';
import { Textarea } from '@/components/ui/textarea';

interface Group {
  id: string;
  name: string;
  description: string | null;
  discount: number;
  color: string;
  autoRule: string | null;
  isActive: boolean;
  _count: { members: number };
  createdAt: string;
}

export function CustomerGroups() {
  const [groups, setGroups] = useState<Group[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editGroup, setEditGroup] = useState<Group | null>(null);
  const [formName, setFormName] = useState('');
  const [formDesc, setFormDesc] = useState('');
  const [formDiscount, setFormDiscount] = useState(0);
  const [formColor, setFormColor] = useState('#10b981');
  const [saving, setSaving] = useState(false);

  const fetchGroups = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/admin/customers/groups');
      const data = await res.json();
      setGroups(data.groups || []);
    } catch (err) {
      console.error('Error fetching groups:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchGroups(); }, []);

  const openNewDialog = () => {
    setEditGroup(null);
    setFormName('');
    setFormDesc('');
    setFormDiscount(0);
    setFormColor('#10b981');
    setDialogOpen(true);
  };

  const openEditDialog = (group: Group) => {
    setEditGroup(group);
    setFormName(group.name);
    setFormDesc(group.description || '');
    setFormDiscount(group.discount);
    setFormColor(group.color);
    setDialogOpen(true);
  };

  const handleSave = async () => {
    if (!formName.trim()) return;
    setSaving(true);
    try {
      if (editGroup) {
        await fetch(`/api/admin/customers/groups/${editGroup.id}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ name: formName, description: formDesc, discount: formDiscount, color: formColor }),
        });
      } else {
        await fetch('/api/admin/customers/groups', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ name: formName, description: formDesc, discount: formDiscount, color: formColor }),
        });
      }
      setDialogOpen(false);
      fetchGroups();
    } catch (err) {
      console.error('Error saving group:', err);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this group?')) return;
    try {
      await fetch(`/api/admin/customers/groups/${id}`, { method: 'DELETE' });
      fetchGroups();
    } catch (err) {
      console.error('Error deleting group:', err);
    }
  };

  const presetColors = ['#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#3b82f6', '#ec4899', '#06b6d4', '#84cc16'];

  if (loading) {
    return (
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }).map((_, i) => (
          <Skeleton key={i} className="h-40" />
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-semibold">Customer Groups</h3>
          <p className="text-sm text-muted-foreground">Organize customers into groups for targeted pricing and campaigns</p>
        </div>
        <Button onClick={openNewDialog} className="bg-emerald-600 hover:bg-emerald-700">
          <Plus className="size-4 mr-1.5" /> Add Group
        </Button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {groups.map((group) => (
          <Card key={group.id} className="relative overflow-hidden">
            <div className="absolute top-0 left-0 right-0 h-1" style={{ backgroundColor: group.color }} />
            <CardContent className="p-5 pt-6">
              <div className="flex items-start justify-between">
                <div>
                  <div className="flex items-center gap-2">
                    <h4 className="font-semibold">{group.name}</h4>
                    {!group.isActive && (
                      <Badge variant="secondary" className="text-xs">Inactive</Badge>
                    )}
                  </div>
                  {group.description && (
                    <p className="text-sm text-muted-foreground mt-1">{group.description}</p>
                  )}
                </div>
                <div className="flex gap-1">
                  <Button variant="ghost" size="icon" className="size-7" onClick={() => openEditDialog(group)}>
                    <Pencil className="size-3.5" />
                  </Button>
                  <Button variant="ghost" size="icon" className="size-7 text-destructive" onClick={() => handleDelete(group.id)}>
                    <Trash2 className="size-3.5" />
                  </Button>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3 mt-4">
                <div className="flex items-center gap-2 text-sm">
                  <Users className="size-4 text-muted-foreground" />
                  <span>{group._count.members} member{group._count.members !== 1 ? 's' : ''}</span>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <Tag className="size-4 text-muted-foreground" />
                  <span>{group.discount}% discount</span>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {groups.length === 0 && (
        <div className="flex flex-col items-center justify-center py-16">
          <Users className="size-12 text-muted-foreground mb-3" />
          <h3 className="text-lg font-semibold">No groups yet</h3>
          <p className="text-sm text-muted-foreground mb-4">Create your first customer group</p>
          <Button onClick={openNewDialog} className="bg-emerald-600 hover:bg-emerald-700">
            <Plus className="size-4 mr-1.5" /> Add Group
          </Button>
        </div>
      )}

      {/* Add/Edit Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>{editGroup ? 'Edit Group' : 'New Group'}</DialogTitle>
            <DialogDescription>
              {editGroup ? 'Update group details' : 'Create a new customer group'}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label>Name</Label>
              <Input placeholder="e.g., VIP, Wholesale..." value={formName} onChange={(e) => setFormName(e.target.value)} />
            </div>
            <div>
              <Label>Description</Label>
              <Textarea placeholder="Group description..." value={formDesc} onChange={(e) => setFormDesc(e.target.value)} />
            </div>
            <div>
              <Label>Discount (%)</Label>
              <Input type="number" min={0} max={100} value={formDiscount} onChange={(e) => setFormDiscount(Number(e.target.value))} />
            </div>
            <div>
              <Label>Color</Label>
              <div className="flex gap-2 mt-1">
                {presetColors.map((c) => (
                  <button
                    key={c}
                    className="size-8 rounded-full border-2 transition-all"
                    style={{ backgroundColor: c, borderColor: formColor === c ? c : 'transparent' }}
                    onClick={() => setFormColor(c)}
                  />
                ))}
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <Button variant="outline" onClick={() => setDialogOpen(false)}>Cancel</Button>
              <Button onClick={handleSave} disabled={!formName.trim() || saving} className="bg-emerald-600 hover:bg-emerald-700">
                {saving ? 'Saving...' : editGroup ? 'Update' : 'Create'}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

export default CustomerGroups;
