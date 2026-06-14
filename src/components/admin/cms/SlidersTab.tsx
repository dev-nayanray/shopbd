'use client';

import {
  Pencil,
  Plus,
  Trash2,
  Search,
  ChevronUp,
  ChevronDown,
  Sliders,
} from 'lucide-react';
import React, { useEffect, useState } from 'react';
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
import { Switch } from '@/components/ui/switch';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Textarea } from '@/components/ui/textarea';
import { getStatusColor } from '@/lib/utils-ecommerce';
import type { CmsSlider } from './types';

interface SliderSlideForm {
  title: string;
  image: string;
  link: string;
  caption: string;
}

const defaultForm = {
  name: '',
  position: 'home_hero',
  autoPlay: true,
  interval: 5000,
  isActive: true,
  slides: [] as SliderSlideForm[],
};

export function SlidersTab() {
  const [sliders, setSliders] = useState<CmsSlider[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [search, setSearch] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<{ name: string; position: string; autoPlay: boolean; interval: number; isActive: boolean; slides: SliderSlideForm[] }>(defaultForm);

  useEffect(() => {
    fetchSliders();
  }, []);

  async function fetchSliders() {
    setLoading(true);
    try {
      const res = await fetch('/api/cms/sliders');
      if (res.ok) {
        const json = await res.json();
        setSliders(json.data || []);
      }
    } catch (error) {
      console.error('Failed to fetch sliders:', error);
    } finally {
      setLoading(false);
    }
  }

  function openCreate() {
    setEditingId(null);
    setForm({ ...defaultForm, slides: [] });
    setDialogOpen(true);
  }

  async function openEdit(slider: CmsSlider) {
    setEditingId(slider.id);
    // Load full slider data with items from the detail endpoint
    try {
      const res = await fetch(`/api/cms/sliders/${slider.id}`);
      if (res.ok) {
        const json = await res.json();
        const fullSlider = json.data as CmsSlider;
        setForm({
          name: fullSlider.name,
          position: fullSlider.position,
          autoPlay: fullSlider.autoPlay,
          interval: fullSlider.interval,
          isActive: fullSlider.isActive,
          slides: (fullSlider.items || []).map((item) => ({
            title: item.title || '',
            image: item.image,
            link: item.link || '',
            caption: item.caption || '',
          })),
        });
      } else {
        // Fallback: use list data
        setForm({
          name: slider.name,
          position: slider.position,
          autoPlay: slider.autoPlay,
          interval: slider.interval,
          isActive: slider.isActive,
          slides: (slider.items || []).map((item) => ({
            title: item.title || '',
            image: item.image,
            link: item.link || '',
            caption: item.caption || '',
          })),
        });
      }
    } catch {
      setForm({
        name: slider.name,
        position: slider.position,
        autoPlay: slider.autoPlay,
        interval: slider.interval,
        isActive: slider.isActive,
        slides: (slider.items || []).map((item) => ({
          title: item.title || '',
          image: item.image,
          link: item.link || '',
          caption: item.caption || '',
        })),
      });
    }
    setDialogOpen(true);
  }

  async function handleSave() {
    if (!form.name) {
      toast.error('Slider name is required');
      return;
    }
    try {
      const payload = {
        name: form.name,
        position: form.position || 'home_hero',
        autoPlay: form.autoPlay,
        interval: form.interval,
        isActive: form.isActive,
        items: form.slides.map((s, i) => ({ ...s, sortOrder: i })),
      };

      let res: Response;
      if (editingId) {
        res = await fetch(`/api/cms/sliders/${editingId}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
      } else {
        res = await fetch('/api/cms/sliders', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
      }

      if (res.ok) {
        toast.success(editingId ? 'Slider updated successfully' : 'Slider created successfully');
        setDialogOpen(false);
        setEditingId(null);
        setForm({ ...defaultForm, slides: [] });
        fetchSliders();
      } else {
        toast.error(editingId ? 'Failed to update slider' : 'Failed to create slider');
      }
    } catch {
      toast.error(editingId ? 'Failed to update slider' : 'Failed to create slider');
    }
  }

  async function handleDelete(id: string) {
    if (!confirm('Are you sure you want to delete this slider?')) return;
    try {
      const res = await fetch(`/api/cms/sliders/${id}`, { method: 'DELETE' });
      if (res.ok) {
        toast.success('Slider deleted');
        fetchSliders();
      } else {
        toast.error('Failed to delete slider');
      }
    } catch {
      toast.error('Failed to delete slider');
    }
  }

  function addSlide() {
    setForm({ ...form, slides: [...form.slides, { title: '', image: '', link: '', caption: '' }] });
  }

  function removeSlide(index: number) {
    setForm({ ...form, slides: form.slides.filter((_, i) => i !== index) });
  }

  function moveSlide(index: number, direction: 'up' | 'down') {
    const newSlides = [...form.slides];
    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= newSlides.length) return;
    [newSlides[index], newSlides[targetIndex]] = [newSlides[targetIndex], newSlides[index]];
    setForm({ ...form, slides: newSlides });
  }

  function updateSlide(index: number, field: keyof SliderSlideForm, value: string) {
    const newSlides = [...form.slides];
    newSlides[index] = { ...newSlides[index], [field]: value };
    setForm({ ...form, slides: newSlides });
  }

  const filteredSliders = sliders.filter(
    (s) => !search || s.name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
          <Input placeholder="Search sliders..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-9" />
        </div>
        <Button className="bg-emerald-600 hover:bg-emerald-700" onClick={openCreate}>
          <Plus className="mr-2 size-4" /> Add Slider
        </Button>
      </div>

      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Position</TableHead>
                <TableHead>Slides</TableHead>
                <TableHead>Auto Play</TableHead>
                <TableHead>Active</TableHead>
                <TableHead className="w-[100px]">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                Array.from({ length: 3 }).map((_, i) => (
                  <TableRow key={i}>
                    {Array.from({ length: 6 }).map((_, j) => (
                      <TableCell key={j}><Skeleton className="h-5 w-full" /></TableCell>
                    ))}
                  </TableRow>
                ))
              ) : filteredSliders.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                    <Sliders className="mx-auto mb-2 size-8 opacity-20" />
                    No sliders found
                  </TableCell>
                </TableRow>
              ) : (
                filteredSliders.map((slider) => (
                  <TableRow key={slider.id}>
                    <TableCell className="font-medium text-sm">{slider.name}</TableCell>
                    <TableCell className="text-sm capitalize">{slider.position?.replace(/_/g, ' ')}</TableCell>
                    <TableCell className="text-sm">{slider.items?.length || 0} slides</TableCell>
                    <TableCell>
                      {slider.autoPlay ? (
                        <Badge variant="secondary" className="text-xs bg-emerald-100 text-emerald-800 dark:bg-emerald-950/30 dark:text-emerald-400">Yes</Badge>
                      ) : (
                        <span className="text-sm text-muted-foreground">No</span>
                      )}
                    </TableCell>
                    <TableCell>
                      <Badge variant="secondary" className={`text-xs ${getStatusColor(slider.isActive ? 'active' : 'inactive')}`}>
                        {slider.isActive ? 'Active' : 'Inactive'}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1">
                        <Button variant="ghost" size="icon" className="size-7" onClick={() => openEdit(slider)}>
                          <Pencil className="size-3.5" />
                        </Button>
                        <Button variant="ghost" size="icon" className="size-7 text-red-600" onClick={() => handleDelete(slider.id)}>
                          <Trash2 className="size-3.5" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Create/Edit Slider Dialog */}
      <Dialog open={dialogOpen} onOpenChange={(open) => {
        setDialogOpen(open);
        if (!open) setEditingId(null);
      }}>
        <DialogContent className="max-w-2xl max-h-[85vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editingId ? 'Edit Slider' : 'Create Slider'}</DialogTitle>
            <DialogDescription>{editingId ? 'Update slider and slide items' : 'Add a new slider with slide items'}</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <Label>Slider Name *</Label>
                <Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="e.g., Homepage Hero" />
              </div>
              <div className="space-y-2">
                <Label>Position</Label>
                <Select value={form.position} onValueChange={(v) => setForm({ ...form, position: v })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="home_hero">Home Hero</SelectItem>
                    <SelectItem value="home_mid">Home Middle</SelectItem>
                    <SelectItem value="category_top">Category Top</SelectItem>
                    <SelectItem value="product_gallery">Product Gallery</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="flex items-center gap-6">
              <div className="flex items-center gap-2">
                <Switch checked={form.autoPlay} onCheckedChange={(c) => setForm({ ...form, autoPlay: c })} />
                <Label>Auto Play</Label>
              </div>
              <div className="flex items-center gap-2">
                <Label className="whitespace-nowrap">Interval (ms):</Label>
                <Input type="number" value={form.interval} onChange={(e) => setForm({ ...form, interval: parseInt(e.target.value) || 5000 })} className="w-24" />
              </div>
              <div className="flex items-center gap-2">
                <Switch checked={form.isActive} onCheckedChange={(c) => setForm({ ...form, isActive: c })} />
                <Label>Active</Label>
              </div>
            </div>

            {/* Slides Management */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <Label className="text-sm font-medium">Slides</Label>
                <Button variant="outline" size="sm" onClick={addSlide}>
                  <Plus className="mr-1 size-3" /> Add Slide
                </Button>
              </div>
              {form.slides.length === 0 ? (
                <div className="text-center py-6 text-muted-foreground text-sm border rounded-lg border-dashed">
                  No slides yet. Click &quot;Add Slide&quot; to add slides.
                </div>
              ) : (
                <div className="space-y-3 max-h-64 overflow-y-auto">
                  {form.slides.map((slide, i) => (
                    <Card key={i}>
                      <CardHeader className="p-3 pb-2">
                        <div className="flex items-center justify-between">
                          <CardTitle className="text-xs font-medium">Slide {i + 1}</CardTitle>
                          <div className="flex items-center gap-1">
                            <Button variant="ghost" size="icon" className="size-6" disabled={i === 0} onClick={() => moveSlide(i, 'up')}>
                              <ChevronUp className="size-3" />
                            </Button>
                            <Button variant="ghost" size="icon" className="size-6" disabled={i === form.slides.length - 1} onClick={() => moveSlide(i, 'down')}>
                              <ChevronDown className="size-3" />
                            </Button>
                            <Button variant="ghost" size="icon" className="size-6 text-red-600" onClick={() => removeSlide(i)}>
                              <Trash2 className="size-3" />
                            </Button>
                          </div>
                        </div>
                      </CardHeader>
                      <CardContent className="p-3 pt-1 space-y-2">
                        <Input value={slide.title} onChange={(e) => updateSlide(i, 'title', e.target.value)} placeholder="Slide title" />
                        <Input value={slide.image} onChange={(e) => updateSlide(i, 'image', e.target.value)} placeholder="Image URL" />
                        <Input value={slide.link} onChange={(e) => updateSlide(i, 'link', e.target.value)} placeholder="Link URL (optional)" />
                        <Textarea value={slide.caption} onChange={(e) => updateSlide(i, 'caption', e.target.value)} placeholder="Caption (optional)" rows={2} />
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <Button variant="outline" onClick={() => { setDialogOpen(false); setEditingId(null); }}>Cancel</Button>
              <Button className="bg-emerald-600 hover:bg-emerald-700" onClick={handleSave}>
                {editingId ? 'Update Slider' : 'Create Slider'}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
