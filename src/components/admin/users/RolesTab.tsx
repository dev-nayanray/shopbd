'use client';

import {
  ChevronDown,
  ChevronUp,
  Copy,
  Key,
  Loader2,
  Lock,
  Pencil,
  Plus,
  Shield,
  Trash2,
  Users,
} from 'lucide-react';
import React, { useCallback, useEffect, useState } from 'react';
import { toast } from 'sonner';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import { Textarea } from '@/components/ui/textarea';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import type { AdminRole } from './types';

const PRESET_COLORS = [
  { value: '#ef4444', label: 'Red' },
  { value: '#f97316', label: 'Orange' },
  { value: '#eab308', label: 'Yellow' },
  { value: '#22c55e', label: 'Green' },
  { value: '#10b981', label: 'Emerald' },
  { value: '#06b6d4', label: 'Cyan' },
  { value: '#3b82f6', label: 'Blue' },
  { value: '#8b5cf6', label: 'Violet' },
  { value: '#ec4899', label: 'Pink' },
  { value: '#6b7280', label: 'Gray' },
];

interface RoleWithExtras extends AdminRole {
  permissionsCount?: number;
  usersCount?: number;
  permissions?: { id: string; name: string; label: string; category: string }[];
}

export function RolesTab() {
  const [roles, setRoles] = useState<RoleWithExtras[]>([]);
  const [loading, setLoading] = useState(true);
  const [expandedRole, setExpandedRole] = useState<string | null>(null);

  // Dialog states
  const [createOpen, setCreateOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [selectedRole, setSelectedRole] = useState<RoleWithExtras | null>(null);
  const [saving, setSaving] = useState(false);

  // Form states
  const [formName, setFormName] = useState('');
  const [formLabel, setFormLabel] = useState('');
  const [formDescription, setFormDescription] = useState('');
  const [formColor, setFormColor] = useState('#10b981');

  const fetchRoles = useCallback(async () => {
    try {
      setLoading(true);
      const res = await fetch('/api/admin/roles?includePermissions=true&includeUserCount=true');
      if (res.ok) {
        const json = await res.json();
        setRoles(json.roles || []);
      }
    } catch (error) {
      console.error('Failed to fetch roles:', error);
      toast.error('Failed to load roles');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchRoles();
  }, [fetchRoles]);

  const resetForm = () => {
    setFormName('');
    setFormLabel('');
    setFormDescription('');
    setFormColor('#10b981');
  };

  const openCreateDialog = () => {
    resetForm();
    setCreateOpen(true);
  };

  const openEditDialog = (role: RoleWithExtras) => {
    setSelectedRole(role);
    setFormName(role.name);
    setFormLabel(role.label);
    setFormDescription(role.description || '');
    setFormColor(role.color);
    setEditOpen(true);
  };

  const openDeleteDialog = (role: RoleWithExtras) => {
    setSelectedRole(role);
    setDeleteOpen(true);
  };

  const handleCreate = async () => {
    if (!formName.trim()) { toast.error('Role name is required'); return; }
    if (!formLabel.trim()) { toast.error('Role label is required'); return; }

    try {
      setSaving(true);
      const res = await fetch('/api/admin/roles', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: formName.trim().toLowerCase().replace(/\s+/g, '_'),
          label: formLabel,
          description: formDescription || null,
          color: formColor,
        }),
      });
      const json = await res.json();
      if (json.success) {
        toast.success('Role created successfully');
        setCreateOpen(false);
        resetForm();
        fetchRoles();
      } else {
        toast.error(json.error || 'Failed to create role');
      }
    } catch {
      toast.error('Failed to create role');
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = async () => {
    if (!selectedRole) return;
    if (!formLabel.trim()) { toast.error('Role label is required'); return; }

    try {
      setSaving(true);
      const body: Record<string, unknown> = {
        label: formLabel,
        description: formDescription || null,
        color: formColor,
      };
      // Only allow name change for non-system roles
      if (!selectedRole.isSystem) {
        body.name = formName.trim().toLowerCase().replace(/\s+/g, '_');
      }
      const res = await fetch(`/api/admin/roles/${selectedRole.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      const json = await res.json();
      if (json.success) {
        toast.success('Role updated successfully');
        setEditOpen(false);
        fetchRoles();
      } else {
        toast.error(json.error || 'Failed to update role');
      }
    } catch {
      toast.error('Failed to update role');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!selectedRole) return;
    try {
      setSaving(true);
      const res = await fetch(`/api/admin/roles/${selectedRole.id}`, { method: 'DELETE' });
      const json = await res.json();
      if (json.success) {
        toast.success('Role deleted successfully');
        setDeleteOpen(false);
        fetchRoles();
      } else {
        toast.error(json.error || 'Failed to delete role');
      }
    } catch {
      toast.error('Failed to delete role');
    } finally {
      setSaving(false);
    }
  };

  const handleClone = async (role: RoleWithExtras) => {
    try {
      const permissionIds = role.permissions?.map(p => p.id) || [];
      const res = await fetch('/api/admin/roles', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: `${role.name}_clone_${Date.now().toString(36)}`,
          label: `${role.label} (Clone)`,
          description: role.description ? `Cloned from ${role.label}: ${role.description}` : `Cloned from ${role.label}`,
          color: role.color,
          permissionIds,
        }),
      });
      const json = await res.json();
      if (json.success) {
        toast.success(`Cloned role "${role.label}" successfully`);
        fetchRoles();
      } else {
        toast.error(json.error || 'Failed to clone role');
      }
    } catch {
      toast.error('Failed to clone role');
    }
  };

  const toggleExpand = (roleId: string) => {
    setExpandedRole(expandedRole === roleId ? null : roleId);
  };

  if (loading) {
    return (
      <div className="grid gap-4 grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
        {[...Array(6)].map((_, i) => (
          <Card key={i}>
            <CardContent className="p-6">
              <Skeleton className="h-32 w-full" />
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-semibold">Role Management</h3>
          <p className="text-sm text-muted-foreground">{roles.length} roles configured</p>
        </div>
        <Button onClick={openCreateDialog} size="sm">
          <Plus className="size-4 mr-1" /> Create Role
        </Button>
      </div>

      {/* Role Cards */}
      <div className="grid gap-4 grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
        {roles.map((role) => {
          const isExpanded = expandedRole === role.id;
          const permissionsByCategory: Record<string, typeof role.permissions> = {};
          if (role.permissions) {
            for (const perm of role.permissions) {
              const cat = perm.category;
              if (!permissionsByCategory[cat]) permissionsByCategory[cat] = [];
              permissionsByCategory[cat].push(perm);
            }
          }

          return (
            <Card key={role.id} className="hover:shadow-md transition-shadow">
              <CardContent className="p-4">
                {/* Role Header */}
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <div
                      className="flex size-8 items-center justify-center rounded-lg"
                      style={{ backgroundColor: `${role.color}20`, color: role.color }}
                    >
                      <Shield className="size-4" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h4 className="font-semibold text-sm">{role.label}</h4>
                        {role.isSystem && (
                          <Badge variant="secondary" className="text-[10px] px-1.5 py-0 bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400">
                            <Lock className="size-2.5 mr-0.5" /> System
                          </Badge>
                        )}
                      </div>
                      <p className="text-xs text-muted-foreground">{role.name}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-0.5">
                    <TooltipProvider>
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <Button variant="ghost" size="icon" className="size-7" onClick={() => openEditDialog(role)}>
                            <Pencil className="size-3.5" />
                          </Button>
                        </TooltipTrigger>
                        <TooltipContent>Edit</TooltipContent>
                      </Tooltip>
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <Button variant="ghost" size="icon" className="size-7" onClick={() => handleClone(role)}>
                            <Copy className="size-3.5" />
                          </Button>
                        </TooltipTrigger>
                        <TooltipContent>Clone</TooltipContent>
                      </Tooltip>
                      {!role.isSystem && (
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <Button variant="ghost" size="icon" className="size-7 text-destructive hover:text-destructive" onClick={() => openDeleteDialog(role)}>
                              <Trash2 className="size-3.5" />
                            </Button>
                          </TooltipTrigger>
                          <TooltipContent>Delete</TooltipContent>
                        </Tooltip>
                      )}
                    </TooltipProvider>
                  </div>
                </div>

                {/* Description */}
                {role.description && (
                  <p className="text-xs text-muted-foreground mb-3 line-clamp-2">{role.description}</p>
                )}

                {/* Stats */}
                <div className="flex items-center gap-4 mb-3">
                  <div className="flex items-center gap-1 text-xs text-muted-foreground">
                    <Users className="size-3.5" />
                    <span>{role.usersCount ?? role._count?.userRoles ?? 0} users</span>
                  </div>
                  <div className="flex items-center gap-1 text-xs text-muted-foreground">
                    <Key className="size-3.5" />
                    <span>{role.permissionsCount ?? role._count?.rolePermissions ?? 0} permissions</span>
                  </div>
                </div>

                {/* Color indicator */}
                <div className="flex items-center gap-2 mb-3">
                  <div className="size-3 rounded-full" style={{ backgroundColor: role.color }} />
                  <span className="text-xs text-muted-foreground" style={{ color: role.color }}>{role.color}</span>
                </div>

                {/* Expand Permissions */}
                {role.permissions && role.permissions.length > 0 && (
                  <>
                    <button
                      onClick={() => toggleExpand(role.id)}
                      className="flex items-center gap-1 text-xs font-medium text-emerald-600 hover:text-emerald-700 w-full"
                    >
                      {isExpanded ? <ChevronUp className="size-3.5" /> : <ChevronDown className="size-3.5" />}
                      {isExpanded ? 'Hide permissions' : `Show ${role.permissions.length} permissions`}
                    </button>
                    {isExpanded && (
                      <div className="mt-3 space-y-2 max-h-48 overflow-y-auto">
                        {Object.entries(permissionsByCategory).map(([category, perms]) => (
                          <div key={category}>
                            <p className="text-[10px] font-semibold uppercase text-muted-foreground mb-1">{category}</p>
                            <div className="flex flex-wrap gap-1">
                              {perms.map((perm) => (
                                <Badge key={perm.id} variant="secondary" className="text-[10px] px-1.5 py-0">
                                  {perm.label}
                                </Badge>
                              ))}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </>
                )}
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Create Role Dialog */}
      <Dialog open={createOpen} onOpenChange={setCreateOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Create New Role</DialogTitle>
            <DialogDescription>Define a new role with custom permissions</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-2">
              <Label htmlFor="role-name">Name *</Label>
              <Input
                id="role-name"
                value={formName}
                onChange={(e) => setFormName(e.target.value)}
                placeholder="e.g. content_manager"
              />
              <p className="text-[11px] text-muted-foreground">Lowercase, underscores allowed. Used internally.</p>
            </div>
            <div className="space-y-2">
              <Label htmlFor="role-label">Label *</Label>
              <Input
                id="role-label"
                value={formLabel}
                onChange={(e) => setFormLabel(e.target.value)}
                placeholder="e.g. Content Manager"
              />
              <p className="text-[11px] text-muted-foreground">Display name shown to users.</p>
            </div>
            <div className="space-y-2">
              <Label htmlFor="role-description">Description</Label>
              <Textarea
                id="role-description"
                value={formDescription}
                onChange={(e) => setFormDescription(e.target.value)}
                placeholder="What this role can do..."
                rows={3}
              />
            </div>
            <div className="space-y-2">
              <Label>Color</Label>
              <div className="flex flex-wrap gap-2">
                {PRESET_COLORS.map((color) => (
                  <button
                    key={color.value}
                    onClick={() => setFormColor(color.value)}
                    className={`size-8 rounded-full border-2 transition-all ${
                      formColor === color.value ? 'border-foreground scale-110' : 'border-transparent hover:scale-105'
                    }`}
                    style={{ backgroundColor: color.value }}
                    title={color.label}
                  />
                ))}
              </div>
              <div className="flex items-center gap-2 mt-1">
                <Input
                  value={formColor}
                  onChange={(e) => setFormColor(e.target.value)}
                  placeholder="#10b981"
                  className="w-32"
                />
                <div className="size-6 rounded-full border" style={{ backgroundColor: formColor }} />
              </div>
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="outline" onClick={() => setCreateOpen(false)}>Cancel</Button>
            <Button onClick={handleCreate} disabled={saving}>
              {saving ? <Loader2 className="size-4 animate-spin mr-1" /> : <Plus className="size-4 mr-1" />} Create Role
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Edit Role Dialog */}
      <Dialog open={editOpen} onOpenChange={setEditOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Edit Role</DialogTitle>
            <DialogDescription>
              {selectedRole?.isSystem ? 'Limited changes allowed for system roles' : 'Update role configuration'}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-2">
              <Label htmlFor="edit-role-name">Name</Label>
              <Input
                id="edit-role-name"
                value={formName}
                onChange={(e) => setFormName(e.target.value)}
                disabled={selectedRole?.isSystem}
              />
              {selectedRole?.isSystem && (
                <p className="text-[11px] text-amber-600">System role name cannot be changed</p>
              )}
            </div>
            <div className="space-y-2">
              <Label htmlFor="edit-role-label">Label</Label>
              <Input
                id="edit-role-label"
                value={formLabel}
                onChange={(e) => setFormLabel(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="edit-role-description">Description</Label>
              <Textarea
                id="edit-role-description"
                value={formDescription}
                onChange={(e) => setFormDescription(e.target.value)}
                rows={3}
              />
            </div>
            <div className="space-y-2">
              <Label>Color</Label>
              <div className="flex flex-wrap gap-2">
                {PRESET_COLORS.map((color) => (
                  <button
                    key={color.value}
                    onClick={() => setFormColor(color.value)}
                    className={`size-8 rounded-full border-2 transition-all ${
                      formColor === color.value ? 'border-foreground scale-110' : 'border-transparent hover:scale-105'
                    }`}
                    style={{ backgroundColor: color.value }}
                    title={color.label}
                  />
                ))}
              </div>
              <div className="flex items-center gap-2 mt-1">
                <Input
                  value={formColor}
                  onChange={(e) => setFormColor(e.target.value)}
                  placeholder="#10b981"
                  className="w-32"
                />
                <div className="size-6 rounded-full border" style={{ backgroundColor: formColor }} />
              </div>
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="outline" onClick={() => setEditOpen(false)}>Cancel</Button>
            <Button onClick={handleEdit} disabled={saving}>
              {saving ? <Loader2 className="size-4 animate-spin mr-1" /> : <Pencil className="size-4 mr-1" />} Update Role
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <Dialog open={deleteOpen} onOpenChange={setDeleteOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Delete Role</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete &ldquo;{selectedRole?.label}&rdquo;?
            </DialogDescription>
          </DialogHeader>
          <p className="text-sm text-muted-foreground">
            This action cannot be undone. All permissions assigned to this role will be removed.
          </p>
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="outline" onClick={() => setDeleteOpen(false)}>Cancel</Button>
            <Button variant="destructive" onClick={handleDelete} disabled={saving}>
              {saving ? <Loader2 className="size-4 animate-spin mr-1" /> : <Trash2 className="size-4 mr-1" />} Delete Role
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
