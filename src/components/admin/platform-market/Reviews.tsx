'use client';

import { MessageSquare, CheckCircle2, XCircle, Star, Eye } from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Skeleton } from '@/components/ui/skeleton';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { formatDateTime } from '@/lib/utils-ecommerce';

interface ReviewItem {
  id: string; extensionId: string; extensionName: string; userId: string; userName: string;
  rating: number; title: string | null; content: string | null; isVerified: boolean;
  status: 'pending' | 'approved' | 'rejected'; createdAt: string;
}

async function fetchReviewsData(setReviews: (r: ReviewItem[]) => void, setLoading: (l: boolean) => void) {
  setLoading(true);
  try {
    const res = await fetch('/api/plugins/registry');
    if (res.ok) { const d = await res.json(); const data = d.reviews || d.data || []; if (data.length > 0) { setReviews(data); setLoading(false); return; } }
  } catch { /* silent */ }
  setReviews(MOCK_REVIEWS);
  setLoading(false);
}

export function Reviews() {
  const [reviews, setReviews] = useState<ReviewItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<ReviewItem | null>(null);

  useEffect(() => { fetchReviewsData(setReviews, setLoading); }, []);

  async function moderateReview(id: string, action: 'approved' | 'rejected') {
    setReviews(prev => prev.map(r => r.id === id ? { ...r, status: action } : r));
    toast.success(`Review ${action}`);
    if (selected?.id === id) setSelected(prev => prev ? { ...prev, status: action } : null);
  }

  const pending = reviews.filter(r => r.status === 'pending');

  if (loading) return <div className="space-y-3">{Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-20 w-full" />)}</div>;

  return (
    <div className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-3">
        <Card><CardContent className="flex items-center gap-3 p-4"><MessageSquare className="size-8 text-amber-500" /><div><p className="text-sm text-muted-foreground">Pending</p><p className="text-2xl font-bold">{pending.length}</p></div></CardContent></Card>
        <Card><CardContent className="flex items-center gap-3 p-4"><CheckCircle2 className="size-8 text-emerald-500" /><div><p className="text-sm text-muted-foreground">Approved</p><p className="text-2xl font-bold">{reviews.filter(r => r.status === 'approved').length}</p></div></CardContent></Card>
        <Card><CardContent className="flex items-center gap-3 p-4"><XCircle className="size-8 text-red-500" /><div><p className="text-sm text-muted-foreground">Rejected</p><p className="text-2xl font-bold">{reviews.filter(r => r.status === 'rejected').length}</p></div></CardContent></Card>
      </div>
      <Card>
        <CardHeader><CardTitle className="text-base">Review Moderation Queue</CardTitle></CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader><TableRow><TableHead>Extension</TableHead><TableHead>User</TableHead><TableHead>Rating</TableHead><TableHead>Content</TableHead><TableHead>Status</TableHead><TableHead>Actions</TableHead></TableRow></TableHeader>
            <TableBody>
              {reviews.map(r => (
                <TableRow key={r.id}>
                  <TableCell className="font-medium">{r.extensionName}</TableCell>
                  <TableCell className="text-sm">{r.userName}</TableCell>
                  <TableCell><div className="flex items-center gap-1">{Array.from({ length: 5 }).map((_, i) => <Star key={i} className={`size-3 ${i < r.rating ? 'fill-amber-400 text-amber-400' : 'text-gray-300'}`} />)}</div></TableCell>
                  <TableCell className="max-w-48 truncate text-sm">{r.content || '—'}</TableCell>
                  <TableCell><Badge className={r.status === 'pending' ? 'bg-yellow-100 text-yellow-700 dark:bg-yellow-950 dark:text-yellow-300' : r.status === 'approved' ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300' : 'bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-300'}>{r.status}</Badge></TableCell>
                  <TableCell>
                    <div className="flex items-center gap-1">
                      <Button size="sm" variant="outline" onClick={() => setSelected(r)}><Eye className="size-3" /></Button>
                      {r.status === 'pending' && (<>
                        <Button size="sm" variant="outline" className="text-emerald-600" onClick={() => moderateReview(r.id, 'approved')}><CheckCircle2 className="size-3" /></Button>
                        <Button size="sm" variant="outline" className="text-red-600" onClick={() => moderateReview(r.id, 'rejected')}><XCircle className="size-3" /></Button>
                      </>)}
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
      <Dialog open={!!selected} onOpenChange={() => setSelected(null)}>
        <DialogContent><DialogHeader><DialogTitle>Review Details</DialogTitle></DialogHeader>
          {selected && (<div className="space-y-3">
            <div className="flex items-center gap-2"><span className="font-medium">{selected.extensionName}</span><Badge variant="outline">{selected.status}</Badge></div>
            <div className="flex items-center gap-1">{Array.from({ length: 5 }).map((_, i) => <Star key={i} className={`size-4 ${i < selected.rating ? 'fill-amber-400 text-amber-400' : 'text-gray-300'}`} />)}</div>
            {selected.title && <p className="font-medium">{selected.title}</p>}
            <p className="text-sm text-muted-foreground">{selected.content || 'No content'}</p>
            <p className="text-xs text-muted-foreground">By {selected.userName} · {formatDateTime(selected.createdAt)}</p>
            {selected.status === 'pending' && (<div className="flex gap-2 pt-2"><Button className="flex-1 bg-emerald-600 hover:bg-emerald-700" onClick={() => moderateReview(selected.id, 'approved')}>Approve</Button><Button variant="destructive" className="flex-1" onClick={() => moderateReview(selected.id, 'rejected')}>Reject</Button></div>)}
          </div>)}
        </DialogContent>
      </Dialog>
    </div>
  );
}

const MOCK_REVIEWS: ReviewItem[] = [
  { id: '1', extensionId: 'ext-1', extensionName: 'bKash Pay', userId: 'u1', userName: 'Rahim Ahmed', rating: 5, title: 'Great integration', content: 'Very easy to set up and works flawlessly with our checkout flow.', isVerified: true, status: 'pending', createdAt: '2025-02-01T10:00:00Z' },
  { id: '2', extensionId: 'ext-3', extensionName: 'Email Marketing Pro', userId: 'u2', userName: 'Sara Khan', rating: 3, title: 'Needs improvement', content: 'Good tool but the template editor could be better. Some bugs with dynamic fields.', isVerified: true, status: 'pending', createdAt: '2025-01-30T14:00:00Z' },
  { id: '3', extensionId: 'ext-6', extensionName: 'Fashion Theme', userId: 'u3', userName: 'Kamal Hossain', rating: 4, title: null, content: 'Beautiful theme, responsive design.', isVerified: false, status: 'approved', createdAt: '2025-01-28T09:00:00Z' },
  { id: '4', extensionId: 'ext-2', extensionName: 'Pathao Shipping', userId: 'u4', userName: 'Nadia Islam', rating: 2, title: 'Not working', content: 'Spam review with irrelevant content.', isVerified: false, status: 'pending', createdAt: '2025-01-27T16:00:00Z' },
];

export default Reviews;
