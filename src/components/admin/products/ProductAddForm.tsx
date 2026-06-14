'use client';

import {
  ChevronLeft, ChevronRight, Check, Sparkles, Loader2, Plus, Trash2, GripVertical, X,
} from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Separator } from '@/components/ui/separator';
import { Textarea } from '@/components/ui/textarea';
import { useUIStore } from '@/stores/ui-store';
import type { CategoryItem, BrandItem } from './types';

const STEPS = [
  { id: 1, title: 'Basic Info' },
  { id: 2, title: 'Pricing & Inventory' },
  { id: 3, title: 'Organization' },
  { id: 4, title: 'Variants' },
  { id: 5, title: 'Media' },
  { id: 6, title: 'SEO' },
  { id: 7, title: 'Publishing' },
];

interface VariantRow {
  id: string;
  attributes: string; // JSON string
  sku: string;
  price: string;
  comparePrice: string;
  stock: string;
  isActive: boolean;
}

interface ImageRow {
  id: string;
  url: string;
  altText: string;
}

export function ProductAddForm() {
  const { setAdminSection } = useUIStore();
  const [step, setStep] = useState(1);
  const [submitting, setSubmitting] = useState(false);
  const [aiLoading, setAiLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [categories, setCategories] = useState<CategoryItem[]>([]);
  const [brands, setBrands] = useState<BrandItem[]>([]);
  const [success, setSuccess] = useState(false);

  const [form, setForm] = useState({
    name: '', slug: '', description: '', shortDesc: '', sku: '',
    price: '', comparePrice: '', costPrice: '', stock: '0', manageStock: true,
    lowStockThreshold: '10', categoryId: '', brandId: '', tags: '', collections: '',
    metaTitle: '', metaDescription: '', urlSlug: '', canonicalUrl: '',
    status: 'draft', visibility: 'public', publishDate: '',
  });
  const [variants, setVariants] = useState<VariantRow[]>([]);
  const [images, setImages] = useState<ImageRow[]>([]);

  useEffect(() => {
    const loadFilters = async () => {
      try {
        const [catRes, brandRes] = await Promise.all([fetch('/api/categories'), fetch('/api/brands')]);
        if (catRes.ok) { const d = await catRes.json(); setCategories(Array.isArray(d) ? d : d.categories || []); }
        if (brandRes.ok) { const d = await brandRes.json(); setBrands(Array.isArray(d) ? d : d.brands || []); }
      } catch (e) { console.error(e); }
    };
    loadFilters();
  }, []);

  const generateSlug = (name: string) =>
    name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

  const updateForm = (key: string, value: string | boolean) => setForm(prev => ({ ...prev, [key]: value }));

  const validate = (): boolean => {
    const e: Record<string, string> = {};
    if (step === 1) {
      if (!form.name.trim()) e.name = 'Product name is required';
      if (!form.description.trim()) e.description = 'Description is required';
      if (!form.sku.trim()) e.sku = 'SKU is required';
    }
    if (step === 2) {
      if (!form.price || parseFloat(form.price) <= 0) e.price = 'Valid price is required';
    }
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleNext = () => { if (validate()) setStep(s => Math.min(7, s + 1)); };
  const handlePrev = () => setStep(s => Math.max(1, s - 1));

  const generateAiDescription = async () => {
    if (!form.name.trim()) return;
    setAiLoading(true);
    try {
      const res = await fetch('/api/ai/product-description', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ productName: form.name, category: form.categoryId, features: form.tags }),
      });
      if (res.ok) {
        const data = await res.json();
        if (data.data?.description) updateForm('description', data.data.description);
        if (data.data?.shortDescription) updateForm('shortDesc', data.data.shortDescription);
      }
    } catch (e) { console.error(e); }
    finally { setAiLoading(false); }
  };

  const addVariant = () => {
    setVariants(prev => [...prev, {
      id: Date.now().toString(), attributes: '{}', sku: '', price: '', comparePrice: '', stock: '0', isActive: true,
    }]);
  };

  const removeVariant = (id: string) => setVariants(prev => prev.filter(v => v.id !== id));
  const updateVariant = (id: string, key: keyof VariantRow, value: string | boolean) =>
    setVariants(prev => prev.map(v => v.id === id ? { ...v, [key]: value } : v));

  const addImage = () => {
    setImages(prev => [...prev, { id: Date.now().toString(), url: '', altText: '' }]);
  };
  const removeImage = (id: string) => setImages(prev => prev.filter(i => i.id !== id));
  const updateImage = (id: string, key: keyof ImageRow, value: string) =>
    setImages(prev => prev.map(i => i.id === id ? { ...i, [key]: value } : i));

  const handleSubmit = async () => {
    if (!validate()) return;
    setSubmitting(true);
    try {
      const body = {
        name: form.name,
        slug: form.slug || generateSlug(form.name),
        description: form.description,
        shortDesc: form.shortDesc || null,
        sku: form.sku,
        price: parseFloat(form.price),
        comparePrice: form.comparePrice ? parseFloat(form.comparePrice) : null,
        costPrice: form.costPrice ? parseFloat(form.costPrice) : null,
        stock: parseInt(form.stock) || 0,
        manageStock: form.manageStock,
        lowStockThreshold: parseInt(form.lowStockThreshold) || 10,
        categoryId: form.categoryId || null,
        brandId: form.brandId || null,
        tags: form.tags ? form.tags.split(',').map(t => t.trim()).filter(Boolean) : [],
        images: images.filter(i => i.url.trim()).map(i => i.url),
        mainImage: images.find(i => i.url.trim())?.url || null,
        metaTitle: form.metaTitle || null,
        metaDescription: form.metaDescription || null,
        canonicalUrl: form.canonicalUrl || null,
        isActive: form.status === 'active',
        isFeatured: form.visibility === 'featured',
        variations: variants.filter(v => v.sku.trim()).map(v => ({
          sku: v.sku,
          price: v.price,
          comparePrice: v.comparePrice || null,
          stock: parseInt(v.stock) || 0,
          attributes: v.attributes,
          isActive: v.isActive,
        })),
      };
      const res = await fetch('/api/admin/products', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      if (res.ok) {
        setSuccess(true);
      } else {
        const data = await res.json();
        setErrors({ submit: data.error || 'Failed to create product' });
      }
    } catch {
      setErrors({ submit: 'Network error. Please try again.' });
    } finally {
      setSubmitting(false);
    }
  };

  if (success) {
    return (
      <Card className="max-w-lg mx-auto mt-8">
        <CardContent className="p-8 text-center">
          <div className="mx-auto mb-4 flex size-16 items-center justify-center rounded-full bg-emerald-100 dark:bg-emerald-900/30">
            <Check className="size-8 text-emerald-600" />
          </div>
          <h3 className="text-lg font-semibold mb-2">Product Created!</h3>
          <p className="text-muted-foreground mb-6">Your product has been successfully created.</p>
          <div className="flex gap-3 justify-center">
            <Button variant="outline" onClick={() => setAdminSection('products-all')}>View Products</Button>
            <Button className="bg-emerald-600 hover:bg-emerald-700 text-white" onClick={() => {
              setSuccess(false); setStep(1);
              setForm({ name: '', slug: '', description: '', shortDesc: '', sku: '', price: '', comparePrice: '', costPrice: '', stock: '0', manageStock: true, lowStockThreshold: '10', categoryId: '', brandId: '', tags: '', collections: '', metaTitle: '', metaDescription: '', urlSlug: '', canonicalUrl: '', status: 'draft', visibility: 'public', publishDate: '' });
              setVariants([]); setImages([]); setErrors({});
            }}>Add Another</Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      {/* Step Indicator */}
      <div className="flex items-center gap-1 overflow-x-auto pb-2">
        {STEPS.map((s, i) => (
          <React.Fragment key={s.id}>
            <button
              onClick={() => { if (s.id < step || validate()) setStep(s.id); }}
              className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-sm whitespace-nowrap transition-colors ${
                step === s.id
                  ? 'bg-emerald-600 text-white'
                  : step > s.id
                  ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400'
                  : 'bg-muted text-muted-foreground'
              }`}
            >
              {step > s.id ? <Check className="size-3" /> : <span className="size-5 flex items-center justify-center rounded-full border border-current text-xs">{s.id}</span>}
              <span className="hidden sm:inline">{s.title}</span>
            </button>
            {i < STEPS.length - 1 && <div className="w-6 h-px bg-border shrink-0" />}
          </React.Fragment>
        ))}
      </div>

      {/* Step Content */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">{STEPS[step - 1].title}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {step === 1 && (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="name">Product Name *</Label>
                  <Input id="name" value={form.name} onChange={e => { updateForm('name', e.target.value); updateForm('slug', generateSlug(e.target.value)); }} placeholder="Enter product name" />
                  {errors.name && <p className="text-xs text-red-500">{errors.name}</p>}
                </div>
                <div className="space-y-2">
                  <Label htmlFor="slug">Slug</Label>
                  <Input id="slug" value={form.slug} onChange={e => updateForm('slug', e.target.value)} placeholder="auto-generated" />
                </div>
              </div>
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label htmlFor="description">Description *</Label>
                  <Button type="button" variant="outline" size="sm" className="h-7 text-xs" onClick={generateAiDescription} disabled={aiLoading || !form.name.trim()}>
                    {aiLoading ? <Loader2 className="mr-1 size-3 animate-spin" /> : <Sparkles className="mr-1 size-3" />}
                    AI Generate
                  </Button>
                </div>
                <Textarea id="description" value={form.description} onChange={e => updateForm('description', e.target.value)} placeholder="Enter product description" rows={5} />
                {errors.description && <p className="text-xs text-red-500">{errors.description}</p>}
              </div>
              <div className="space-y-2">
                <Label htmlFor="shortDesc">Short Description</Label>
                <Textarea id="shortDesc" value={form.shortDesc} onChange={e => updateForm('shortDesc', e.target.value)} placeholder="Brief summary for product cards" rows={2} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="sku">SKU *</Label>
                <Input id="sku" value={form.sku} onChange={e => updateForm('sku', e.target.value)} placeholder="e.g. PROD-001" />
                {errors.sku && <p className="text-xs text-red-500">{errors.sku}</p>}
              </div>
            </>
          )}

          {step === 2 && (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="price">Price (৳) *</Label>
                  <Input id="price" type="number" value={form.price} onChange={e => updateForm('price', e.target.value)} placeholder="0" />
                  {errors.price && <p className="text-xs text-red-500">{errors.price}</p>}
                </div>
                <div className="space-y-2">
                  <Label htmlFor="comparePrice">Compare Price (৳)</Label>
                  <Input id="comparePrice" type="number" value={form.comparePrice} onChange={e => updateForm('comparePrice', e.target.value)} placeholder="0" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="costPrice">Cost Price (৳)</Label>
                  <Input id="costPrice" type="number" value={form.costPrice} onChange={e => updateForm('costPrice', e.target.value)} placeholder="0" />
                </div>
              </div>
              <Separator />
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="stock">Stock</Label>
                  <Input id="stock" type="number" value={form.stock} onChange={e => updateForm('stock', e.target.value)} placeholder="0" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="lowStockThreshold">Low Stock Threshold</Label>
                  <Input id="lowStockThreshold" type="number" value={form.lowStockThreshold} onChange={e => updateForm('lowStockThreshold', e.target.value)} placeholder="10" />
                </div>
                <div className="flex items-end gap-2">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input type="checkbox" checked={form.manageStock} onChange={e => updateForm('manageStock', e.target.checked)} className="rounded border-gray-300" />
                    <span className="text-sm">Track inventory</span>
                  </label>
                </div>
              </div>
            </>
          )}

          {step === 3 && (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Category</Label>
                  <Select value={form.categoryId} onValueChange={v => updateForm('categoryId', v)}>
                    <SelectTrigger><SelectValue placeholder="Select category" /></SelectTrigger>
                    <SelectContent>
                      {categories.map(c => <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Brand</Label>
                  <Select value={form.brandId} onValueChange={v => updateForm('brandId', v)}>
                    <SelectTrigger><SelectValue placeholder="Select brand" /></SelectTrigger>
                    <SelectContent>
                      {brands.map(b => <SelectItem key={b.id} value={b.id}>{b.name}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="tags">Tags (comma-separated)</Label>
                <Input id="tags" value={form.tags} onChange={e => updateForm('tags', e.target.value)} placeholder="e.g. summer, cotton, casual" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="collections">Collections</Label>
                <Input id="collections" value={form.collections} onChange={e => updateForm('collections', e.target.value)} placeholder="e.g. Summer 2025, New Arrivals" />
              </div>
            </>
          )}

          {step === 4 && (
            <>
              <div className="flex items-center justify-between mb-4">
                <p className="text-sm text-muted-foreground">Add size, color, material variants with individual pricing and stock.</p>
                <Button type="button" variant="outline" size="sm" onClick={addVariant}>
                  <Plus className="mr-1 size-3" /> Add Variant
                </Button>
              </div>
              {variants.length === 0 ? (
                <div className="text-center py-8 border-2 border-dashed rounded-lg">
                  <p className="text-muted-foreground text-sm">No variants added yet</p>
                  <Button type="button" variant="outline" size="sm" className="mt-2" onClick={addVariant}>
                    <Plus className="mr-1 size-3" /> Add First Variant
                  </Button>
                </div>
              ) : (
                <div className="space-y-3 max-h-96 overflow-y-auto">
                  {variants.map(v => (
                    <Card key={v.id} className="p-3">
                      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
                        <div className="col-span-2 sm:col-span-1 space-y-1">
                          <Label className="text-xs">Attributes (JSON)</Label>
                          <Input value={v.attributes} onChange={e => updateVariant(v.id, 'attributes', e.target.value)} placeholder='{"color":"Red"}' className="text-xs h-8" />
                        </div>
                        <div className="space-y-1">
                          <Label className="text-xs">SKU</Label>
                          <Input value={v.sku} onChange={e => updateVariant(v.id, 'sku', e.target.value)} placeholder="VAR-001" className="text-xs h-8" />
                        </div>
                        <div className="space-y-1">
                          <Label className="text-xs">Price (৳)</Label>
                          <Input type="number" value={v.price} onChange={e => updateVariant(v.id, 'price', e.target.value)} placeholder="0" className="text-xs h-8" />
                        </div>
                        <div className="space-y-1">
                          <Label className="text-xs">Stock</Label>
                          <Input type="number" value={v.stock} onChange={e => updateVariant(v.id, 'stock', e.target.value)} placeholder="0" className="text-xs h-8" />
                        </div>
                        <div className="flex items-end">
                          <Button type="button" variant="ghost" size="icon" className="size-8 text-red-500" onClick={() => removeVariant(v.id)}>
                            <Trash2 className="size-3" />
                          </Button>
                        </div>
                      </div>
                    </Card>
                  ))}
                </div>
              )}
            </>
          )}

          {step === 5 && (
            <>
              <div className="flex items-center justify-between mb-4">
                <p className="text-sm text-muted-foreground">Add image URLs for the product. First image will be the main image.</p>
                <Button type="button" variant="outline" size="sm" onClick={addImage}>
                  <Plus className="mr-1 size-3" /> Add Image
                </Button>
              </div>
              {images.length === 0 ? (
                <div className="text-center py-8 border-2 border-dashed rounded-lg">
                  <p className="text-muted-foreground text-sm">No images added yet</p>
                  <Button type="button" variant="outline" size="sm" className="mt-2" onClick={addImage}>
                    <Plus className="mr-1 size-3" /> Add First Image
                  </Button>
                </div>
              ) : (
                <div className="space-y-3 max-h-96 overflow-y-auto">
                  {images.map((img, idx) => (
                    <div key={img.id} className="flex items-center gap-3 p-3 border rounded-lg">
                      <GripVertical className="size-4 text-muted-foreground shrink-0 cursor-grab" />
                      {img.url ? (
                        <img src={img.url} alt={img.altText || `Image ${idx + 1}`} className="size-12 object-cover rounded border" />
                      ) : (
                        <div className="size-12 rounded border-2 border-dashed flex items-center justify-center text-muted-foreground text-xs">IMG</div>
                      )}
                      <div className="flex-1 grid grid-cols-1 sm:grid-cols-2 gap-2">
                        <Input value={img.url} onChange={e => updateImage(img.id, 'url', e.target.value)} placeholder="Image URL" className="text-xs h-8" />
                        <Input value={img.altText} onChange={e => updateImage(img.id, 'altText', e.target.value)} placeholder="Alt text" className="text-xs h-8" />
                      </div>
                      <Button type="button" variant="ghost" size="icon" className="size-8 text-red-500 shrink-0" onClick={() => removeImage(img.id)}>
                        <X className="size-3" />
                      </Button>
                    </div>
                  ))}
                </div>
              )}
            </>
          )}

          {step === 6 && (
            <>
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="metaTitle">Meta Title</Label>
                  <Input id="metaTitle" value={form.metaTitle} onChange={e => updateForm('metaTitle', e.target.value)} placeholder="SEO title" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="metaDescription">Meta Description</Label>
                  <Textarea id="metaDescription" value={form.metaDescription} onChange={e => updateForm('metaDescription', e.target.value)} placeholder="SEO description" rows={3} />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="urlSlug">URL Slug</Label>
                    <Input id="urlSlug" value={form.urlSlug || form.slug} onChange={e => updateForm('urlSlug', e.target.value)} placeholder="product-url-slug" />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="canonicalUrl">Canonical URL</Label>
                    <Input id="canonicalUrl" value={form.canonicalUrl} onChange={e => updateForm('canonicalUrl', e.target.value)} placeholder="https://..." />
                  </div>
                </div>
              </div>
            </>
          )}

          {step === 7 && (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Status</Label>
                  <Select value={form.status} onValueChange={v => updateForm('status', v)}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="draft">Draft</SelectItem>
                      <SelectItem value="active">Active / Published</SelectItem>
                      <SelectItem value="scheduled">Scheduled</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Visibility</Label>
                  <Select value={form.visibility} onValueChange={v => updateForm('visibility', v)}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="public">Public</SelectItem>
                      <SelectItem value="hidden">Hidden</SelectItem>
                      <SelectItem value="featured">Featured</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              {form.status === 'scheduled' && (
                <div className="space-y-2">
                  <Label htmlFor="publishDate">Publish Date</Label>
                  <Input id="publishDate" type="datetime-local" value={form.publishDate} onChange={e => updateForm('publishDate', e.target.value)} />
                </div>
              )}
              <Separator />
              <div className="rounded-lg bg-muted/50 p-4 space-y-2">
                <h4 className="font-medium text-sm">Product Summary</h4>
                <div className="grid grid-cols-2 gap-2 text-sm">
                  <span className="text-muted-foreground">Name:</span><span>{form.name || '—'}</span>
                  <span className="text-muted-foreground">SKU:</span><span>{form.sku || '—'}</span>
                  <span className="text-muted-foreground">Price:</span><span>{form.price ? `৳${form.price}` : '—'}</span>
                  <span className="text-muted-foreground">Stock:</span><span>{form.stock}</span>
                  <span className="text-muted-foreground">Category:</span><span>{categories.find(c => c.id === form.categoryId)?.name || '—'}</span>
                  <span className="text-muted-foreground">Brand:</span><span>{brands.find(b => b.id === form.brandId)?.name || '—'}</span>
                  <span className="text-muted-foreground">Variants:</span><span>{variants.length}</span>
                  <span className="text-muted-foreground">Images:</span><span>{images.filter(i => i.url.trim()).length}</span>
                </div>
              </div>
              {errors.submit && <p className="text-sm text-red-500">{errors.submit}</p>}
            </>
          )}
        </CardContent>
      </Card>

      {/* Navigation Buttons */}
      <div className="flex items-center justify-between">
        <Button variant="outline" onClick={step === 1 ? () => setAdminSection('products-all') : handlePrev}>
          <ChevronLeft className="mr-1 size-4" /> {step === 1 ? 'Back to Products' : 'Previous'}
        </Button>
        <div className="flex gap-2">
          {step < 7 ? (
            <Button className="bg-emerald-600 hover:bg-emerald-700 text-white" onClick={handleNext}>
              Next <ChevronRight className="ml-1 size-4" />
            </Button>
          ) : (
            <Button className="bg-emerald-600 hover:bg-emerald-700 text-white" onClick={handleSubmit} disabled={submitting}>
              {submitting ? <><Loader2 className="mr-1 size-4 animate-spin" /> Creating...</> : <><Check className="mr-1 size-4" /> Create Product</>}
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
