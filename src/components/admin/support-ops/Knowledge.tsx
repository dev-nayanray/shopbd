'use client';

import { BookOpen, Plus, Search, ThumbsUp, ThumbsDown, Eye, Edit } from 'lucide-react';
import React, { useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/select';
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from '@/components/ui/table';
import { Textarea } from '@/components/ui/textarea';
import type { KBArticle } from './types';

const CATEGORIES = ['Orders', 'Payments', 'Shipping', 'Account', 'Returns', 'General'];

const DEMO_ARTICLES: KBArticle[] = [
  { id: 'kb-1', title: 'How to track your order', category: 'Orders', author: 'John S.', status: 'published', views: 1240, helpfulYes: 89, helpfulNo: 5, updatedAt: '2025-02-28' },
  { id: 'kb-2', title: 'Payment methods accepted', category: 'Payments', author: 'Sarah L.', status: 'published', views: 890, helpfulYes: 72, helpfulNo: 3, updatedAt: '2025-02-25' },
  { id: 'kb-3', title: 'Return policy explained', category: 'Returns', author: 'Mike P.', status: 'review', views: 560, helpfulYes: 45, helpfulNo: 8, updatedAt: '2025-03-01' },
  { id: 'kb-4', title: 'Account security best practices', category: 'Account', author: 'John S.', status: 'draft', views: 0, helpfulYes: 0, helpfulNo: 0, updatedAt: '2025-03-01' },
  { id: 'kb-5', title: 'Shipping zones and timelines', category: 'Shipping', author: 'Sarah L.', status: 'published', views: 2100, helpfulYes: 156, helpfulNo: 12, updatedAt: '2025-02-20' },
];

const STATUS_STYLE: Record<string, string> = {
  published: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-300',
  draft: 'bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-300',
  review: 'bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-300',
};

export function Knowledge() {
  const [articles, setArticles] = useState<KBArticle[]>(DEMO_ARTICLES);
  const [search, setSearch] = useState('');
  const [filterCat, setFilterCat] = useState('all');
  const [newTitle, setNewTitle] = useState('');
  const [newCat, setNewCat] = useState('');
  const [newContent, setNewContent] = useState('');

  const filtered = articles.filter((a) => {
    if (filterCat !== 'all' && a.category !== filterCat) return false;
    if (search && !a.title.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  function addArticle() {
    if (!newTitle || !newCat) return;
    const art: KBArticle = { id: `kb-${Date.now()}`, title: newTitle, category: newCat, author: 'You', status: 'draft', views: 0, helpfulYes: 0, helpfulNo: 0, updatedAt: new Date().toISOString().split('T')[0] };
    setArticles((prev) => [art, ...prev]);
    setNewTitle(''); setNewCat(''); setNewContent('');
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between">
        <div className="flex gap-3">
          <Input placeholder="Search articles..." value={search} onChange={(e) => setSearch(e.target.value)} className="sm:max-w-[240px]" />
          <Select value={filterCat} onValueChange={setFilterCat}>
            <SelectTrigger className="w-[150px]"><SelectValue placeholder="Category" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Categories</SelectItem>
              {CATEGORIES.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>
        <Dialog>
          <DialogTrigger asChild><Button size="sm" className="bg-emerald-600 hover:bg-emerald-700"><Plus className="size-4 mr-1" />New Article</Button></DialogTrigger>
          <DialogContent>
            <DialogHeader><DialogTitle>New KB Article</DialogTitle></DialogHeader>
            <div className="space-y-3">
              <div><Label>Title</Label><Input value={newTitle} onChange={(e) => setNewTitle(e.target.value)} /></div>
              <div><Label>Category</Label><Select value={newCat} onValueChange={setNewCat}><SelectTrigger><SelectValue placeholder="Select" /></SelectTrigger><SelectContent>{CATEGORIES.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}</SelectContent></Select></div>
              <div><Label>Content</Label><Textarea value={newContent} onChange={(e) => setNewContent(e.target.value)} rows={4} /></div>
              <Button onClick={addArticle} className="bg-emerald-600 hover:bg-emerald-700">Create Draft</Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>
      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow><TableHead>Title</TableHead><TableHead>Category</TableHead><TableHead>Status</TableHead><TableHead className="hidden md:table-cell">Views</TableHead><TableHead className="hidden lg:table-cell">Helpful</TableHead><TableHead>Updated</TableHead></TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((a) => (
                <TableRow key={a.id}>
                  <TableCell className="font-medium">{a.title}</TableCell>
                  <TableCell>{a.category}</TableCell>
                  <TableCell><Badge className={STATUS_STYLE[a.status]}>{a.status}</Badge></TableCell>
                  <TableCell className="hidden md:table-cell"><span className="flex items-center gap-1"><Eye className="size-3" />{a.views}</span></TableCell>
                  <TableCell className="hidden lg:table-cell"><span className="flex items-center gap-2"><span className="text-emerald-600 flex items-center gap-0.5"><ThumbsUp className="size-3" />{a.helpfulYes}</span><span className="text-red-500 flex items-center gap-0.5"><ThumbsDown className="size-3" />{a.helpfulNo}</span></span></TableCell>
                  <TableCell className="text-sm text-muted-foreground">{a.updatedAt}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}

export default Knowledge;
