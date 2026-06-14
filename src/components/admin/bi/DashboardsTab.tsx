'use client';

import {
  Plus,
  Search,
  Edit,
  Eye,
  Trash2,
  LayoutGrid,
  MoreHorizontal,
  X,
  Save,
  GripVertical,
} from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle,
} from '@/components/ui/dialog';
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/select';
import { Separator } from '@/components/ui/separator';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from '@/components/ui/table';
import { Textarea } from '@/components/ui/textarea';
import { formatDateTime } from '@/lib/utils-ecommerce';
import type { BiDashboard, BiWidget } from './types';

const widgetTypes = [
  { value: 'kpi', label: 'KPI Metric' },
  { value: 'chart', label: 'Chart' },
  { value: 'table', label: 'Data Table' },
  { value: 'metric', label: 'Metric Card' },
  { value: 'funnel', label: 'Funnel' },
];

const dashboardTypeColors: Record<string, string> = {
  executive: 'bg-purple-100 text-purple-700 dark:bg-purple-950/30 dark:text-purple-300',
  sales: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/30 dark:text-emerald-300',
  marketing: 'bg-amber-100 text-amber-700 dark:bg-amber-950/30 dark:text-amber-300',
  inventory: 'bg-sky-100 text-sky-700 dark:bg-sky-950/30 dark:text-sky-300',
  financial: 'bg-rose-100 text-rose-700 dark:bg-rose-950/30 dark:text-rose-300',
  custom: 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300',
};

export function DashboardsTab() {
  const [dashboards, setDashboards] = useState<BiDashboard[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [showDialog, setShowDialog] = useState(false);
  const [showViewer, setShowViewer] = useState(false);
  const [selectedDashboard, setSelectedDashboard] = useState<BiDashboard | null>(null);
  const [formData, setFormData] = useState<Record<string, string>>({});
  const [widgets, setWidgets] = useState<Partial<BiWidget>[]>([]);

  useEffect(() => {
    fetchDashboards();
  }, []);

  const fetchDashboards = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/bi/dashboards');
      const data = await res.json();
      setDashboards(data.dashboards || []);
    } catch {
      toast.error('Failed to fetch dashboards');
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = async () => {
    try {
      const res = await fetch('/api/bi/dashboards', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: formData.name,
          description: formData.description,
          type: formData.type || 'custom',
          layout: JSON.stringify({ widgets: widgets.map((w, i) => ({ ...w, order: i })) }),
          visibility: formData.visibility || 'private',
        }),
      });
      await res.json();
      toast.success('Dashboard created');
      setShowDialog(false);
      setFormData({});
      setWidgets([]);
      fetchDashboards();
    } catch {
      toast.error('Failed to create dashboard');
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await fetch(`/api/bi/dashboards?id=${id}`, { method: 'DELETE' });
      toast.success('Dashboard deleted');
      fetchDashboards();
    } catch {
      toast.error('Failed to delete dashboard');
    }
  };

  const addWidget = () => {
    setWidgets([...widgets, { type: 'kpi', title: 'New Widget', config: '{}', position: JSON.stringify({ x: 0, y: widgets.length, w: 4, h: 2 }) }]);
  };

  const updateWidget = (index: number, field: string, value: string) => {
    const updated = [...widgets];
    updated[index] = { ...updated[index], [field]: value };
    setWidgets(updated);
  };

  const removeWidget = (index: number) => {
    setWidgets(widgets.filter((_, i) => i !== index));
  };

  const openViewer = (dashboard: BiDashboard) => {
    setSelectedDashboard(dashboard);
    setShowViewer(true);
  };

  const filteredDashboards = dashboards.filter((d) =>
    d.name.toLowerCase().includes(search.toLowerCase()) ||
    (d.description || '').toLowerCase().includes(search.toLowerCase())
  );

  if (loading) {
    return (
      <div className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <Card key={i}><CardContent className="p-4"><Skeleton className="h-20 w-full" /></CardContent></Card>
          ))}
        </div>
        <Card><CardContent className="p-0"><Skeleton className="h-64 w-full" /></CardContent></Card>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Stats */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card><CardContent className="p-4"><div className="text-sm text-muted-foreground">Total Dashboards</div><div className="text-2xl font-bold">{dashboards.length}</div></CardContent></Card>
        <Card><CardContent className="p-4"><div className="text-sm text-muted-foreground">Default</div><div className="text-2xl font-bold text-emerald-600">{dashboards.filter(d => d.isDefault).length}</div></CardContent></Card>
        <Card><CardContent className="p-4"><div className="text-sm text-muted-foreground">Public</div><div className="text-2xl font-bold">{dashboards.filter(d => d.visibility === 'public').length}</div></CardContent></Card>
        <Card><CardContent className="p-4"><div className="text-sm text-muted-foreground">Private</div><div className="text-2xl font-bold">{dashboards.filter(d => d.visibility === 'private').length}</div></CardContent></Card>
      </div>

      {/* Actions Bar */}
      <div className="flex items-center justify-between gap-2">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
          <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search dashboards..." className="pl-9" />
        </div>
        <Button onClick={() => { setFormData({}); setWidgets([]); setShowDialog(true); }}>
          <Plus className="size-4 mr-1" /> New Dashboard
        </Button>
      </div>

      {/* Dashboard Table */}
      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead className="hidden md:table-cell">Description</TableHead>
                <TableHead>Type</TableHead>
                <TableHead className="hidden sm:table-cell">Widgets</TableHead>
                <TableHead className="hidden lg:table-cell">Updated</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredDashboards.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                    No dashboards found. Create one to get started.
                  </TableCell>
                </TableRow>
              ) : filteredDashboards.map((d) => (
                <TableRow key={d.id}>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <LayoutGrid className="size-4 text-emerald-600 shrink-0" />
                      <div>
                        <p className="font-medium">{d.name}</p>
                        {d.isDefault && <Badge className="text-[10px] bg-emerald-100 text-emerald-700 ml-1">Default</Badge>}
                      </div>
                    </div>
                  </TableCell>
                  <TableCell className="hidden md:table-cell text-sm text-muted-foreground max-w-48 truncate">
                    {d.description || '—'}
                  </TableCell>
                  <TableCell>
                    <Badge className={`text-[10px] ${dashboardTypeColors[d.type] || dashboardTypeColors.custom}`}>
                      {d.type}
                    </Badge>
                  </TableCell>
                  <TableCell className="hidden sm:table-cell">
                    <Badge variant="secondary" className="text-xs">
                      {d._count?.widgets || 0} widgets
                    </Badge>
                  </TableCell>
                  <TableCell className="hidden lg:table-cell text-sm text-muted-foreground">
                    {formatDateTime(d.updatedAt)}
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex items-center justify-end gap-1">
                      <Button variant="ghost" size="sm" onClick={() => openViewer(d)}>
                        <Eye className="size-4" />
                      </Button>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="sm"><MoreHorizontal className="size-4" /></Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem onClick={() => { setSelectedDashboard(d); setFormData({ name: d.name, description: d.description || '', type: d.type, visibility: d.visibility }); setShowDialog(true); }}>
                            <Edit className="size-4 mr-2" /> Edit
                          </DropdownMenuItem>
                          <DropdownMenuItem className="text-red-600" onClick={() => handleDelete(d.id)}>
                            <Trash2 className="size-4 mr-2" /> Delete
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Create/Edit Dashboard Dialog */}
      <Dialog open={showDialog} onOpenChange={setShowDialog}>
        <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{selectedDashboard ? 'Edit Dashboard' : 'Create Dashboard'}</DialogTitle>
            <DialogDescription>{selectedDashboard ? 'Update dashboard settings' : 'Build a new BI dashboard'}</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Name</Label>
                <Input value={formData.name || ''} onChange={(e) => setFormData({ ...formData, name: e.target.value })} placeholder="Dashboard name" />
              </div>
              <div>
                <Label>Type</Label>
                <Select value={formData.type || 'custom'} onValueChange={(v) => setFormData({ ...formData, type: v })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="executive">Executive</SelectItem>
                    <SelectItem value="sales">Sales</SelectItem>
                    <SelectItem value="marketing">Marketing</SelectItem>
                    <SelectItem value="inventory">Inventory</SelectItem>
                    <SelectItem value="financial">Financial</SelectItem>
                    <SelectItem value="custom">Custom</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div>
              <Label>Description</Label>
              <Textarea value={formData.description || ''} onChange={(e) => setFormData({ ...formData, description: e.target.value })} placeholder="Dashboard description" />
            </div>
            <div>
              <Label>Visibility</Label>
              <Select value={formData.visibility || 'private'} onValueChange={(v) => setFormData({ ...formData, visibility: v })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="private">Private</SelectItem>
                  <SelectItem value="team">Team</SelectItem>
                  <SelectItem value="public">Public</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <Separator />
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-medium">Widgets ({widgets.length})</h3>
              <Button variant="outline" size="sm" onClick={addWidget}>
                <Plus className="size-3 mr-1" /> Add Widget
              </Button>
            </div>

            {widgets.length === 0 ? (
              <div className="text-center py-6 text-muted-foreground text-sm border-2 border-dashed rounded-lg">
                Add widgets to build your dashboard
              </div>
            ) : (
              <div className="space-y-2 max-h-60 overflow-y-auto">
                {widgets.map((w, i) => (
                  <div key={i} className="flex items-center gap-2 p-3 rounded-lg border bg-card">
                    <GripVertical className="size-4 text-muted-foreground shrink-0" />
                    <div className="flex-1 grid grid-cols-3 gap-2">
                      <Input value={w.title || ''} onChange={(e) => updateWidget(i, 'title', e.target.value)} className="h-8 text-sm" placeholder="Title" />
                      <Select value={w.type || 'kpi'} onValueChange={(v) => updateWidget(i, 'type', v)}>
                        <SelectTrigger className="h-8 text-sm"><SelectValue /></SelectTrigger>
                        <SelectContent>
                          {widgetTypes.map((t) => <SelectItem key={t.value} value={t.value}>{t.label}</SelectItem>)}
                        </SelectContent>
                      </Select>
                      <Input value={w.config || '{}'} onChange={(e) => updateWidget(i, 'config', e.target.value)} className="h-8 text-sm font-mono" placeholder="Config JSON" />
                    </div>
                    <Button variant="ghost" size="sm" className="text-red-600 shrink-0" onClick={() => removeWidget(i)}>
                      <X className="size-4" />
                    </Button>
                  </div>
                ))}
              </div>
            )}

            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setShowDialog(false)}>Cancel</Button>
              <Button onClick={handleCreate} disabled={!formData.name}>
                <Save className="size-4 mr-1" /> {selectedDashboard ? 'Update' : 'Create'}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Dashboard Viewer Dialog */}
      <Dialog open={showViewer} onOpenChange={setShowViewer}>
        <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{selectedDashboard?.name}</DialogTitle>
            <DialogDescription>{selectedDashboard?.description || 'Dashboard viewer'}</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            {selectedDashboard && (
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                {/* Demo widgets rendering */}
                <Card className="col-span-2">
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm">Revenue Overview</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-3xl font-bold text-emerald-600">৳1,24,500</div>
                    <p className="text-xs text-muted-foreground mt-1">+12.5% from last period</p>
                    <div className="flex items-end gap-1 mt-4 h-16">
                      {[40, 55, 35, 65, 50, 75, 60, 80, 70, 90, 85, 95].map((h, i) => (
                        <div key={i} className="flex-1 bg-emerald-200 dark:bg-emerald-800 rounded-t" style={{ height: `${h}%` }} />
                      ))}
                    </div>
                  </CardContent>
                </Card>
                <Card>
                  <CardHeader className="pb-2"><CardTitle className="text-sm">Orders Today</CardTitle></CardHeader>
                  <CardContent>
                    <div className="text-3xl font-bold">284</div>
                    <p className="text-xs text-emerald-600 mt-1">+8.3% ↑</p>
                  </CardContent>
                </Card>
                <Card>
                  <CardHeader className="pb-2"><CardTitle className="text-sm">Avg. Order Value</CardTitle></CardHeader>
                  <CardContent>
                    <div className="text-3xl font-bold">৳438</div>
                    <p className="text-xs text-red-500 mt-1">-2.1% ↓</p>
                  </CardContent>
                </Card>
                <Card className="col-span-2">
                  <CardHeader className="pb-2"><CardTitle className="text-sm">Top Products</CardTitle></CardHeader>
                  <CardContent>
                    <div className="space-y-2">
                      {['Wireless Headphones', 'Smart Watch Pro', 'USB-C Hub', 'Laptop Stand', 'Mechanical Keyboard'].map((p, i) => (
                        <div key={i} className="flex items-center justify-between text-sm">
                          <span>{p}</span>
                          <span className="font-medium">৳{(Math.random() * 50000 + 5000).toFixed(0)}</span>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
