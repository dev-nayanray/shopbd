'use client';

import {
  CheckCircle2,
  Key,
  Loader2,
  RotateCcw,
  Save,
  Shield,
  XCircle,
} from 'lucide-react';
import React, { useCallback, useEffect, useState } from 'react';
import { toast } from 'sonner';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';

interface PermissionGroup {
  category: string;
  label: string;
  order: number;
  permissions: {
    id: string;
    name: string;
    label: string;
    category: string;
    description: string | null;
  }[];
  count: number;
}

interface RoleWithPerms {
  id: string;
  name: string;
  label: string;
  color: string;
  isSystem: boolean;
  permissions: { id: string; name: string; label: string; category: string }[];
}

const CATEGORY_COLORS: Record<string, string> = {
  users: 'bg-blue-50 dark:bg-blue-950/20 border-blue-200 dark:border-blue-800',
  products: 'bg-purple-50 dark:bg-purple-950/20 border-purple-200 dark:border-purple-800',
  orders: 'bg-orange-50 dark:bg-orange-950/20 border-orange-200 dark:border-orange-800',
  inventory: 'bg-teal-50 dark:bg-teal-950/20 border-teal-200 dark:border-teal-800',
  customers: 'bg-pink-50 dark:bg-pink-950/20 border-pink-200 dark:border-pink-800',
  vendors: 'bg-cyan-50 dark:bg-cyan-950/20 border-cyan-200 dark:border-cyan-800',
  marketing: 'bg-amber-50 dark:bg-amber-950/20 border-amber-200 dark:border-amber-800',
  analytics: 'bg-emerald-50 dark:bg-emerald-950/20 border-emerald-200 dark:border-emerald-800',
  finance: 'bg-yellow-50 dark:bg-yellow-950/20 border-yellow-200 dark:border-yellow-800',
  shipping: 'bg-indigo-50 dark:bg-indigo-950/20 border-indigo-200 dark:border-indigo-800',
  content: 'bg-rose-50 dark:bg-rose-950/20 border-rose-200 dark:border-rose-800',
  support: 'bg-lime-50 dark:bg-lime-950/20 border-lime-200 dark:border-lime-800',
  settings: 'bg-gray-50 dark:bg-gray-950/20 border-gray-200 dark:border-gray-800',
  security: 'bg-red-50 dark:bg-red-950/20 border-red-200 dark:border-red-800',
  roles: 'bg-violet-50 dark:bg-violet-950/20 border-violet-200 dark:border-violet-800',
  permissions: 'bg-fuchsia-50 dark:bg-fuchsia-950/20 border-fuchsia-200 dark:border-fuchsia-800',
  blog: 'bg-sky-50 dark:bg-sky-950/20 border-sky-200 dark:border-sky-800',
  reviews: 'bg-emerald-50 dark:bg-emerald-950/20 border-emerald-200 dark:border-emerald-800',
  system: 'bg-slate-50 dark:bg-slate-950/20 border-slate-200 dark:border-slate-800',
};

export function PermissionsTab() {
  const [permissionGroups, setPermissionGroups] = useState<PermissionGroup[]>([]);
  const [roles, setRoles] = useState<RoleWithPerms[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [hasChanges, setHasChanges] = useState(false);

  // Track permission states per role: { roleId: Set<permissionId> }
  const [rolePermissions, setRolePermissions] = useState<Record<string, Set<string>>>({});
  const [originalPermissions, setOriginalPermissions] = useState<Record<string, Set<string>>>({});

  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      const [permRes, rolesRes] = await Promise.all([
        fetch('/api/admin/permissions'),
        fetch('/api/admin/roles?includePermissions=true&includeUserCount=false'),
      ]);

      if (permRes.ok) {
        const permJson = await permRes.json();
        setPermissionGroups(permJson.grouped || []);
      }

      if (rolesRes.ok) {
        const rolesJson = await rolesRes.json();
        const rolesData: RoleWithPerms[] = (rolesJson.roles || []).map((r: RoleWithPerms) => ({
          id: r.id,
          name: r.name,
          label: r.label,
          color: r.color,
          isSystem: r.isSystem,
          permissions: r.permissions || [],
        }));
        setRoles(rolesData);

        // Initialize permission state
        const permMap: Record<string, Set<string>> = {};
        const origMap: Record<string, Set<string>> = {};
        for (const role of rolesData) {
          const permIds = new Set(role.permissions.map((p: { id: string }) => p.id));
          permMap[role.id] = new Set(permIds);
          origMap[role.id] = new Set(permIds);
        }
        setRolePermissions(permMap);
        setOriginalPermissions(origMap);
        setHasChanges(false);
      }
    } catch (error) {
      console.error('Failed to fetch permissions data:', error);
      toast.error('Failed to load permissions');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const togglePermission = (roleId: string, permissionId: string) => {
    setRolePermissions(prev => {
      const next = { ...prev };
      const perms = new Set(next[roleId] || []);
      if (perms.has(permissionId)) {
        perms.delete(permissionId);
      } else {
        perms.add(permissionId);
      }
      next[roleId] = perms;
      // Check if there are any changes
      let changed = false;
      for (const rid of Object.keys(next)) {
        const current = next[rid];
        const original = originalPermissions[rid];
        if (!current || !original) continue;
        if (current.size !== original.size || [...current].some(id => !original.has(id))) {
          changed = true;
          break;
        }
      }
      setHasChanges(changed);
      return next;
    });
  };

  const toggleAllInCategory = (categoryId: string, permissionIds: string[], roleId: string) => {
    setRolePermissions(prev => {
      const next = { ...prev };
      const perms = new Set(next[roleId] || []);
      const allChecked = permissionIds.every(pid => perms.has(pid));
      if (allChecked) {
        for (const pid of permissionIds) perms.delete(pid);
      } else {
        for (const pid of permissionIds) perms.add(pid);
      }
      next[roleId] = perms;
      let changed = false;
      for (const rid of Object.keys(next)) {
        const current = next[rid];
        const original = originalPermissions[rid];
        if (!current || !original) continue;
        if (current.size !== original.size || [...current].some(id => !original.has(id))) {
          changed = true;
          break;
        }
      }
      setHasChanges(changed);
      return next;
    });
  };

  const handleSave = async () => {
    try {
      setSaving(true);
      // Save each changed role's permissions
      const promises = roles.map(async (role) => {
        const current = rolePermissions[role.id];
        const original = originalPermissions[role.id];
        if (!current || !original) return;
        // Check if changed
        if (current.size === original.size && [...current].every(id => original.has(id))) return;

        const res = await fetch(`/api/admin/roles/${role.id}/permissions`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ permissionIds: [...current] }),
        });
        return res.json();
      });

      await Promise.all(promises);
      toast.success('Permissions saved successfully');
      setHasChanges(false);
      // Refresh data
      fetchData();
    } catch {
      toast.error('Failed to save permissions');
    } finally {
      setSaving(false);
    }
  };

  const handleReset = () => {
    setRolePermissions(prev => {
      const next: Record<string, Set<string>> = {};
      for (const [rid, perms] of Object.entries(originalPermissions)) {
        next[rid] = new Set(perms);
      }
      return next;
    });
    setHasChanges(false);
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="flex gap-2">
          <Skeleton className="h-10 w-24" />
          <Skeleton className="h-10 w-24" />
        </div>
        {[...Array(3)].map((_, i) => (
          <Card key={i}>
            <CardContent className="p-6">
              <Skeleton className="h-40 w-full" />
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <div>
          <h3 className="text-lg font-semibold">Permission Matrix</h3>
          <p className="text-sm text-muted-foreground">
            {permissionGroups.reduce((sum, g) => sum + g.count, 0)} permissions across {permissionGroups.length} categories
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={handleReset} disabled={!hasChanges || saving}>
            <RotateCcw className="size-4 mr-1" /> Reset
          </Button>
          <Button size="sm" onClick={handleSave} disabled={!hasChanges || saving}>
            {saving ? <Loader2 className="size-4 animate-spin mr-1" /> : <Save className="size-4 mr-1" />} Save Changes
          </Button>
        </div>
      </div>

      {/* Legend */}
      <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
        <div className="flex items-center gap-1">
          <CheckCircle2 className="size-3.5 text-green-600" /> Granted
        </div>
        <div className="flex items-center gap-1">
          <XCircle className="size-3.5 text-gray-400" /> Not granted
        </div>
        <div className="flex items-center gap-1">
          <Shield className="size-3.5 text-amber-600" /> System role (limited editing)
        </div>
      </div>

      {/* Permission Matrix */}
      <div className="overflow-x-auto">
        {permissionGroups.map((group) => (
          <Card key={group.category} className="mb-4">
            <CardHeader className="pb-2">
              <div className="flex items-center gap-2">
                <Key className="size-4 text-muted-foreground" />
                <CardTitle className="text-base">{group.label}</CardTitle>
                <Badge variant="secondary" className="text-[10px]">{group.count} permissions</Badge>
              </div>
            </CardHeader>
            <CardContent className="p-0">
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b">
                      <th className="text-left p-3 font-medium text-muted-foreground min-w-[200px]">Permission</th>
                      {roles.map((role) => (
                        <th key={role.id} className="text-center p-2 min-w-[100px]">
                          <div className="flex flex-col items-center gap-1">
                            <div
                              className="size-3 rounded-full"
                              style={{ backgroundColor: role.color }}
                            />
                            <span className="text-xs font-medium truncate max-w-[90px]">{role.label}</span>
                            {role.isSystem && <Shield className="size-3 text-amber-600" />}
                          </div>
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {group.permissions.map((perm) => (
                      <tr key={perm.id} className="border-b last:border-0 hover:bg-muted/30">
                        <td className="p-3">
                          <div>
                            <p className="font-medium text-sm">{perm.label}</p>
                            <p className="text-[11px] text-muted-foreground">{perm.name}</p>
                            {perm.description && (
                              <p className="text-[10px] text-muted-foreground mt-0.5">{perm.description}</p>
                            )}
                          </div>
                        </td>
                        {roles.map((role) => {
                          const isGranted = rolePermissions[role.id]?.has(perm.id) ?? false;
                          return (
                            <td key={role.id} className="text-center p-2">
                              <TooltipProvider>
                                <Tooltip>
                                  <TooltipTrigger asChild>
                                    <div className="flex justify-center">
                                      <Checkbox
                                        checked={isGranted}
                                        onCheckedChange={() => togglePermission(role.id, perm.id)}
                                        className={isGranted ? 'border-green-500 data-[state=checked]:bg-green-500' : ''}
                                      />
                                    </div>
                                  </TooltipTrigger>
                                  <TooltipContent>
                                    {isGranted ? 'Granted' : 'Not granted'} for {role.label}
                                  </TooltipContent>
                                </Tooltip>
                              </TooltipProvider>
                            </td>
                          );
                        })}
                      </tr>
                    ))}
                    {/* Toggle all row */}
                    <tr className="bg-muted/20">
                      <td className="p-2 text-xs font-medium text-muted-foreground">Toggle all in category</td>
                      {roles.map((role) => (
                        <td key={role.id} className="text-center p-2">
                          <Button
                            variant="ghost"
                            size="sm"
                            className="h-6 text-[11px]"
                            onClick={() => toggleAllInCategory(group.category, group.permissions.map(p => p.id), role.id)}
                          >
                            Toggle
                          </Button>
                        </td>
                      ))}
                    </tr>
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Unsaved Changes Indicator */}
      {hasChanges && (
        <div className="fixed bottom-4 right-4 z-50">
          <Card className="shadow-lg border-emerald-300 dark:border-emerald-700">
            <CardContent className="p-3 flex items-center gap-3">
              <p className="text-sm font-medium">Unsaved changes</p>
              <Button size="sm" variant="outline" onClick={handleReset}>Discard</Button>
              <Button size="sm" onClick={handleSave} disabled={saving}>
                {saving ? <Loader2 className="size-4 animate-spin mr-1" /> : <Save className="size-4 mr-1" />} Save
              </Button>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
