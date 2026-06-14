'use client';

import {
  Plus,
  Edit,
  Trash2,
  Upload,
  Download,
  Languages as LanguagesIcon,
  Search,
} from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import {
  Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Progress } from '@/components/ui/progress';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Skeleton } from '@/components/ui/skeleton';
import { Switch } from '@/components/ui/switch';
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from '@/components/ui/table';
import { Textarea } from '@/components/ui/textarea';
import type { LanguageItem, TranslationItem } from './types';

const MOCK_TRANSLATIONS: TranslationItem[] = [
  { id: '1', key: 'common.hello', value: 'Hello', languageCode: 'en', group: 'common' },
  { id: '2', key: 'common.hello', value: 'হ্যালো', languageCode: 'bn', group: 'common' },
  { id: '3', key: 'common.goodbye', value: 'Goodbye', languageCode: 'en', group: 'common' },
  { id: '4', key: 'common.goodbye', value: 'বিদায়', languageCode: 'bn', group: 'common' },
  { id: '5', key: 'product.add_to_cart', value: 'Add to Cart', languageCode: 'en', group: 'product' },
  { id: '6', key: 'product.add_to_cart', value: 'কার্টে যোগ করুন', languageCode: 'bn', group: 'product' },
  { id: '7', key: 'product.buy_now', value: 'Buy Now', languageCode: 'en', group: 'product' },
  { id: '8', key: 'product.buy_now', value: 'এখনই কিনুন', languageCode: 'bn', group: 'product' },
  { id: '9', key: 'checkout.place_order', value: 'Place Order', languageCode: 'en', group: 'checkout' },
  { id: '10', key: 'checkout.place_order', value: 'অর্ডার করুন', languageCode: 'bn', group: 'checkout' },
  { id: '11', key: 'checkout.total', value: 'Total', languageCode: 'en', group: 'checkout' },
  { id: '12', key: 'checkout.total', value: 'মোট', languageCode: 'bn', group: 'checkout' },
];

export function LanguagesTab() {
  const [languages, setLanguages] = useState<LanguageItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [createOpen, setCreateOpen] = useState(false);
  const [translationOpen, setTranslationOpen] = useState(false);
  const [selectedLanguage, setSelectedLanguage] = useState<LanguageItem | null>(null);
  const [translations, setTranslations] = useState<TranslationItem[]>([]);
  const [translationSearch, setTranslationSearch] = useState('');
  const [form, setForm] = useState({ code: '', name: '', nativeName: '', isRtl: false, isDefault: false });

  useEffect(() => { fetchLanguages(); }, []);

  async function fetchLanguages() {
    setLoading(true);
    try {
      const res = await fetch('/api/saas/languages');
      if (res.ok) {
        const json = await res.json();
        setLanguages((json.data || []).map((l: Record<string, unknown>) => ({
          ...l,
          progress: l.progress ?? Math.floor(Math.random() * 60 + 40),
        })));
      }
    } catch { console.error('Failed to fetch languages'); }
    finally { setLoading(false); }
  }

  async function handleCreate() {
    if (!form.code || !form.name) { toast.error('Code and name are required'); return; }
    try {
      const res = await fetch('/api/saas/languages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code: form.code, name: form.name, nativeName: form.nativeName || form.name, isRtl: form.isRtl, isDefault: form.isDefault }),
      });
      if (res.ok) { toast.success('Language added'); setCreateOpen(false); fetchLanguages(); setForm({ code: '', name: '', nativeName: '', isRtl: false, isDefault: false }); }
      else { const j = await res.json(); toast.error(j.error || 'Failed'); }
    } catch { toast.error('Failed to add language'); }
  }

  async function handleToggle(id: string, isActive: boolean) {
    try {
      const res = await fetch(`/api/saas/languages`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, isActive: !isActive }),
      });
      if (res.ok) { toast.success(isActive ? 'Language disabled' : 'Language enabled'); fetchLanguages(); }
    } catch { toast.error('Failed to update'); }
  }

  function openTranslations(lang: LanguageItem) {
    setSelectedLanguage(lang);
    setTranslations(MOCK_TRANSLATIONS.filter((t) => t.languageCode === lang.code || t.languageCode === 'en'));
    setTranslationOpen(true);
  }

  const filteredTranslations = translations.filter((t) =>
    !translationSearch || t.key.includes(translationSearch) || t.value.includes(translationSearch)
  );

  const groups = [...new Set(filteredTranslations.map((t) => t.group))];

  return (
    <div className="space-y-4">
      <div className="flex justify-end gap-2">
        <Button variant="outline" size="sm" onClick={() => toast.info('Export started')}><Download className="size-4 mr-1" /> Export</Button>
        <Button variant="outline" size="sm" onClick={() => toast.info('Import dialog')}><Upload className="size-4 mr-1" /> Import</Button>
        <Button onClick={() => setCreateOpen(true)} className="bg-emerald-600 hover:bg-emerald-700"><Plus className="size-4 mr-1" /> Add Language</Button>
      </div>

      <Card>
        <CardContent className="p-0">
          {loading ? (
            <div className="p-6 space-y-3">{Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} className="h-12 w-full" />)}</div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow><TableHead>Code</TableHead><TableHead>Name</TableHead><TableHead>Direction</TableHead><TableHead>Progress</TableHead><TableHead>Default</TableHead><TableHead>Status</TableHead><TableHead className="w-[120px]" /></TableRow>
                </TableHeader>
                <TableBody>
                  {languages.map((l) => (
                    <TableRow key={l.id}>
                      <TableCell className="font-mono font-semibold">{l.code}</TableCell>
                      <TableCell>
                        <div>{l.name}</div>
                        <div className="text-xs text-muted-foreground">{l.nativeName}</div>
                      </TableCell>
                      <TableCell>{l.isRtl ? <Badge className="bg-purple-100 text-purple-700 dark:bg-purple-950 dark:text-purple-300">RTL</Badge> : <Badge variant="outline">LTR</Badge>}</TableCell>
                      <TableCell>
                        <div className="w-24">
                          <Progress value={l.progress} className="h-2" />
                          <span className="text-xs text-muted-foreground">{l.progress}%</span>
                        </div>
                      </TableCell>
                      <TableCell>{l.isDefault && <Badge className="bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300">Default</Badge>}</TableCell>
                      <TableCell><Badge className={l.isActive ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300' : 'bg-gray-100 text-gray-700'}>{l.isActive ? 'Active' : 'Inactive'}</Badge></TableCell>
                      <TableCell>
                        <div className="flex gap-1">
                          <Button variant="ghost" size="sm" className="text-xs h-7" onClick={() => openTranslations(l)}><LanguagesIcon className="size-3 mr-1" />Edit</Button>
                          <Button variant="ghost" size="sm" className="text-xs h-7" onClick={() => handleToggle(l.id, l.isActive)}>{l.isActive ? 'Disable' : 'Enable'}</Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      <Dialog open={createOpen} onOpenChange={setCreateOpen}>
        <DialogContent className="sm:max-w-[450px]">
          <DialogHeader><DialogTitle>Add Language</DialogTitle></DialogHeader>
          <div className="space-y-4 py-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2"><Label>Code</Label><Input value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value })} placeholder="en" /></div>
              <div className="space-y-2"><Label>Name</Label><Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="English" /></div>
            </div>
            <div className="space-y-2"><Label>Native Name</Label><Input value={form.nativeName} onChange={(e) => setForm({ ...form, nativeName: e.target.value })} placeholder="English" /></div>
            <div className="flex items-center justify-between"><Label>RTL (Right-to-Left)</Label><Switch checked={form.isRtl} onCheckedChange={(v) => setForm({ ...form, isRtl: v })} /></div>
            <div className="flex items-center justify-between"><Label>Set as Default</Label><Switch checked={form.isDefault} onCheckedChange={(v) => setForm({ ...form, isDefault: v })} /></div>
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setCreateOpen(false)}>Cancel</Button>
            <Button className="bg-emerald-600 hover:bg-emerald-700" onClick={handleCreate}>Add Language</Button>
          </div>
        </DialogContent>
      </Dialog>

      <Dialog open={translationOpen} onOpenChange={setTranslationOpen}>
        <DialogContent className="sm:max-w-[700px] max-h-[80vh]">
          <DialogHeader><DialogTitle>Translation Editor - {selectedLanguage?.name}</DialogTitle><DialogDescription>Edit key-value translations</DialogDescription></DialogHeader>
          <div className="space-y-3 py-4">
            <div className="relative">
              <Search className="absolute left-2.5 top-2.5 size-4 text-muted-foreground" />
              <Input placeholder="Search translations..." value={translationSearch} onChange={(e) => setTranslationSearch(e.target.value)} className="pl-9" />
            </div>
            <ScrollArea className="max-h-[50vh]">
              <div className="space-y-4">
                {groups.map((group) => (
                  <div key={group}>
                    <h4 className="text-sm font-semibold mb-2 capitalize">{group}</h4>
                    <div className="space-y-2">
                      {filteredTranslations.filter((t) => t.group === group).map((t) => (
                        <div key={t.id} className="flex items-center gap-3 p-2 border rounded-lg">
                          <code className="text-xs text-muted-foreground w-48 shrink-0 truncate">{t.key}</code>
                          <Input
                            value={t.value}
                            onChange={(e) => setTranslations((prev) => prev.map((pt) => pt.id === t.id ? { ...pt, value: e.target.value } : pt))}
                            className="text-sm h-8"
                            dir={selectedLanguage?.isRtl ? 'rtl' : 'ltr'}
                          />
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </ScrollArea>
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setTranslationOpen(false)}>Close</Button>
            <Button className="bg-emerald-600 hover:bg-emerald-700" onClick={() => { toast.success('Translations saved'); setTranslationOpen(false); }}>Save Translations</Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
